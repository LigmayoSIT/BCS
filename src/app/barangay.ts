import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Auth } from './auth';

export interface BarangayInfo{
    _id: string;
    barangayLocation: string;
    issueAndConcern: string;
    placeOfResidence: string;
    roadNumber: number;
    nameOfResident: string;
    category?: string;
    status?: string;
    createdAt?: string;
}
export type BarangayInput = Omit<BarangayInfo, '_id'>;

@Injectable({
    providedIn: 'root'
})
export class Barangay {
    private http = inject(HttpClient);
    private auth = inject(Auth);
    private apiURL = 'http://localhost:5000/api/barangay';

    barangayForums = signal<any[]>([]);

    fetchBarInfo(){
        if (!this.auth.isLoggedIn()) return;
        this.http.get<any[]>(this.apiURL).subscribe({
            next: data => this.barangayForums.set(data),
            error: () => this.barangayForums.set([]),
        });
    }
    getBarInfo(id: string){
        return this.http.get<BarangayInfo>(`${this.apiURL}/${id}`);
    }
    saveBarInfo(data: BarangayInput){
        return this.http.post(this.apiURL, data);
    }
    deleteBarInfo(id: string){
        return this.http.delete<void>(`${this.apiURL}/${id}`);
    }
    updateBarInfo(id: string, data: BarangayInput){
        return this.http.put(`${this.apiURL}/${id}`, data);
    }
}
