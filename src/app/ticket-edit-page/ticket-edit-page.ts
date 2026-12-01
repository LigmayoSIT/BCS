import { Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TICKET_CATEGORIES, TICKET_STATUSES } from '../ticket-utils';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Barangay } from '../barangay';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-ticket-edit-page',
  styleUrl: './ticket-edit-page.css',
  templateUrl: './ticket-edit-page.html',
})
export class TicketEditPage implements OnInit {
  private formBuilder = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private barangayService = inject(Barangay);

  id = '';
  categories = TICKET_CATEGORIES;
  statuses = TICKET_STATUSES;
  notFound = signal(false);
  errorMessage = signal('');

  editForm = this.formBuilder.nonNullable.group({
    barangayLocation: ['', Validators.required],
    issueAndConcern: ['', [Validators.required, Validators.minLength(10)]],
    placeOfResidence: ['', Validators.required],
    roadNumber: [1, [Validators.required, Validators.min(1)]],
    nameOfResident: [''],
    category: ['Other'],
    status: ['Pending']
  });

  ngOnInit(){
    this.id = this.route.snapshot.paramMap.get('id') ?? '';
    // the form is pre-filled with the stored ticket
    this.barangayService.getBarInfo(this.id).subscribe({
      next: ticket => this.editForm.patchValue(ticket),
      error: () => this.notFound.set(true),
    });
  }

  isInvalid(name: string){
    const field = this.editForm.get(name);
    return !!field && field.invalid && field.touched;
  }

  onSubmit(){
    if (this.editForm.invalid) return;

    this.barangayService.updateBarInfo(this.id, this.editForm.getRawValue()).subscribe({
      next: () => this.router.navigate(['/public-viewing-page', this.id]),
      error: () => this.errorMessage.set('The changes could not be saved. Please try again.'),
    });
  }
}
