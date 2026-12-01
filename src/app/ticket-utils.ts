export const TICKET_STATUSES = ['Pending', 'In Progress', 'Resolved'];
export const TICKET_CATEGORIES = ['Infrastructure', 'Sanitation', 'Peace and Order', 'Health', 'Utilities', 'Noise', 'Other'];

export function isOverdue(ticket: any): boolean {
    const days = (Date.now() - new Date(ticket.createdAt).getTime()) / (1000 * 60 * 60 * 24);
    return ticket.status !== 'Resolved' && days > 7;
}

export function statusClass(status?: string): string {
    if (status === 'Resolved') return 'status status-resolved';
    if (status === 'In Progress') return 'status status-progress';
    return 'status status-pending';
}
