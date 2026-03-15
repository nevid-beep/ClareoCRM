'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from '@hello-pangea/dnd';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { Lead, LeadStatus } from '@/types';

const PIPELINE_COLUMNS: { status: LeadStatus; label: string; bg: string }[] = [
  { status: 'new', label: 'Ny lead', bg: 'bg-oat-white' },
  { status: 'contacted', label: 'Kontaktad', bg: 'bg-yellow-50' },
  { status: 'contacted_f2', label: 'Kontaktad F2', bg: 'bg-orange-50' },
  { status: 'contacted_f3', label: 'Kontaktad F3', bg: 'bg-orange-50' },
  { status: 'meeting_booked', label: 'M\u00F6te bokat', bg: 'bg-blue-50' },
  { status: 'offer_sent', label: 'Offert skickad', bg: 'bg-purple-50' },
  { status: 'won', label: 'Vunnen', bg: 'bg-green-50' },
  { status: 'lost', label: 'F\u00F6rlorad', bg: 'bg-red-50' },
];

export default function PipelinePage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLeads = useCallback(async () => {
    const res = await fetch('/api/leads');
    if (res.ok) {
      const data = await res.json();
      setLeads(Array.isArray(data) ? data : []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const leadsByStatus = (status: LeadStatus) =>
    leads.filter((l) => l.status === status);

  async function onDragEnd(result: DropResult) {
    if (!result.destination) return;

    const newStatus = result.destination.droppableId as LeadStatus;
    const leadId = result.draggableId;
    const lead = leads.find((l) => l.id === leadId);

    if (!lead || lead.status === newStatus) return;

    // Optimistic update
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status: newStatus } : l))
    );

    await fetch(`/api/leads/${leadId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });
  }

  return (
    <div className="min-h-screen bg-oat">
      <Navbar />
      <main className="px-4 py-6 sm:px-6">
        <h1 className="mb-6 font-heading text-xl font-semibold text-graphite">Pipeline</h1>

        {loading ? (
          <div className="p-8 text-center text-sm text-graphite-muted">Laddar...</div>
        ) : (
          <DragDropContext onDragEnd={onDragEnd}>
            <div className="flex gap-4 overflow-x-auto pb-4">
              {PIPELINE_COLUMNS.map((col) => {
                const colLeads = leadsByStatus(col.status);
                return (
                  <div
                    key={col.status}
                    className={`flex w-72 flex-shrink-0 flex-col rounded-lg border border-sage/20 ${col.bg}`}
                  >
                    <div className="flex items-center justify-between border-b border-sage/20 px-4 py-3">
                      <h3 className="font-heading text-sm font-semibold text-graphite-light">{col.label}</h3>
                      <span className="rounded-full bg-sage-50 px-2 py-0.5 text-xs font-medium text-sage-deep">
                        {colLeads.length}
                      </span>
                    </div>
                    <Droppable droppableId={col.status}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          className={`flex-1 space-y-2 p-3 transition-colors ${
                            snapshot.isDraggingOver ? 'bg-sage-50/50' : ''
                          }`}
                          style={{ minHeight: '120px' }}
                        >
                          {colLeads.map((lead, index) => (
                            <Draggable key={lead.id} draggableId={lead.id} index={index}>
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className={`rounded-md border bg-oat-white p-3 shadow-sm transition-shadow ${
                                    snapshot.isDragging
                                      ? 'border-sage shadow-md'
                                      : 'border-sage/20'
                                  }`}
                                >
                                  <Link
                                    href={`/leads/${lead.id}`}
                                    className="block"
                                    onClick={(e) => {
                                      if (snapshot.isDragging) e.preventDefault();
                                    }}
                                  >
                                    <p className="text-sm font-medium text-graphite">
                                      {lead.company_name}
                                    </p>
                                    {lead.contact_name && (
                                      <p className="mt-0.5 text-xs text-graphite-muted">
                                        {lead.contact_name}
                                      </p>
                                    )}
                                    <div className="mt-2 flex items-center justify-between">
                                      {lead.revenue_ksek != null && (
                                        <span className="text-xs font-medium text-sage-deep">
                                          {lead.revenue_ksek} kSEK
                                        </span>
                                      )}
                                      {lead.assigned_to && (
                                        <span className="text-xs text-graphite-muted/60">
                                          {lead.assigned_to}
                                        </span>
                                      )}
                                    </div>
                                  </Link>
                                </div>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  </div>
                );
              })}
            </div>
          </DragDropContext>
        )}
      </main>
    </div>
  );
}
