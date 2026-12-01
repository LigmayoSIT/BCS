import { Component, ChangeDetectionStrategy, inject, computed, signal, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Barangay, BarangayInfo } from '../barangay';
import { DatePipe } from '@angular/common';
import { isOverdue, statusClass } from '../ticket-utils';
import { RouterLink } from '@angular/router';

@Component({
  imports: [ReactiveFormsModule, RouterLink, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-public-viewing-page',
  styleUrl: './public-viewing-page.css',
  templateUrl: './public-viewing-page.html',
})
export class PublicViewingPage implements OnInit{
  private formBuilder = inject(FormBuilder);
  barangayService = inject(Barangay);
  editingId = signal<string | null>(null);
  isOverdue = isOverdue;
  statusClass = statusClass;
  searchText = signal('');
  statusFilter = signal('');
  sortBy = signal('newest');
  tickets = computed(() => {
    const text = this.searchText().toLowerCase();
    const status = this.statusFilter();
    const list = this.barangayService.barangayForums().filter(t =>
      (!status || (t.status || 'Pending') === status) &&
      [t.barangayLocation, t.issueAndConcern, t.placeOfResidence, t.nameOfResident].join(' ').toLowerCase().includes(text)
    );
    const time = (t: BarangayInfo) => new Date(t.createdAt ?? 0).getTime();
    if (this.sortBy() === 'barangay') list.sort((a, b) => a.barangayLocation.localeCompare(b.barangayLocation));
    else if (this.sortBy() === 'oldest') list.sort((a, b) => time(a) - time(b));
    else list.sort((a, b) => time(b) - time(a));
    return list;
  });

  summary = computed(() => {
    const all = this.barangayService.barangayForums();
    return {
      pending: all.filter(t => (t.status || 'Pending') === 'Pending').length,
      inProgress: all.filter(t => t.status === 'In Progress').length,
      resolved: all.filter(t => t.status === 'Resolved').length,
      overdue: all.filter(t => isOverdue(t)).length
    };
  });

  ngOnInit(){
    this.barangayService.fetchBarInfo();
  }

    deleteBarInfo(id: string){
    if (!confirm('Are you sure to delete this Ticket Card?')) return;

    this.barangayService.deleteBarInfo(id).subscribe({
      next: () => this.barangayService.fetchBarInfo(),
      error: (err: unknown) => console.error('Error: Deletion Failed.', err),
    });
  }

  resetFilters(){
    this.searchText.set('');
    this.statusFilter.set('');
    this.sortBy.set('newest');
  }
}
