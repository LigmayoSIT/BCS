import { Component, inject, signal, OnInit } from '@angular/core';
import { Barangay, BarangayInfo } from '../barangay';
import { isOverdue, statusClass } from '../ticket-utils';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-ticket-detail-page',
  styleUrl: './ticket-detail-page.css',
  templateUrl: './ticket-detail-page.html',
})
export class TicketDetailPage implements OnInit {
    private route = inject(ActivatedRoute);
  private router = inject(Router);
  private barangayService = inject(Barangay);

  isOverdue = isOverdue;
  statusClass = statusClass;
  ticket = signal<BarangayInfo | null>(null);
  errorMessage = signal('');

  ngOnInit(){
    // the :id in /public-viewing-page/:id
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.barangayService.getBarInfo(id).subscribe({
      next: data => this.ticket.set(data),
      error: () => this.errorMessage.set('This ticket was not found.'),
    });
  }

  deleteBarInfo(id: string){
    if (!confirm('Are you sure to delete this Ticket Card?')) return;

    this.barangayService.deleteBarInfo(id).subscribe({
      next: () => this.router.navigate(['/public-viewing-page']),
      error: (err: unknown) => console.error('Error: Deletion Failed.', err),
    });
  }
}
