import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import {
  CardBodyComponent,
  CardComponent,
  ColComponent,
  RowComponent,
  SpinnerComponent
} from '@coreui/angular';
import { AdminService } from '../../../services/admin.service';
import { AdminStats } from '../../../models/admin-stats.model';

@Component({
  selector: 'app-stats',
  standalone: true,
  imports: [
    CommonModule,
    RowComponent,
    ColComponent,
    CardComponent,
    CardBodyComponent,
    SpinnerComponent
  ],
  templateUrl: './stats.component.html',
  styleUrls: ['./stats.component.scss']
})
export class StatsComponent implements OnInit {
  private adminService = inject(AdminService);

  loading = signal(false);
  errorMessage = signal('');

  stats = signal<AdminStats>({
    totalSignalements: 0,
    parCategorie: [],
    parZone: []
  });

  topCategorie = computed(() => this.stats().parCategorie[0]?.nom || '-');
  topZone = computed(() => this.stats().parZone[0]?.nom || '-');

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.adminService.getStats().subscribe({
      next: (data) => {
        this.stats.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(
          err?.error?.message || 'Erreur lors du chargement des statistiques.'
        );
      }
    });
  }

  getPercent(value: number, total: number): number {
    if (!total) return 0;
    return Math.round((value / total) * 100);
  }
}