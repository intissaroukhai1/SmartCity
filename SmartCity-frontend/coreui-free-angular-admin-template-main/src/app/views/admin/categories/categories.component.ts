import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  ButtonDirective,
  CardBodyComponent,
  CardComponent,
  ColComponent,
  RowComponent,
  SpinnerComponent,
  TableDirective
} from '@coreui/angular';
import { AdminService } from '../../../services/admin.service';
import { CategoryDto, CreateCategoryDto, UpdateCategoryDto } from '../../../models/category.model';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DatePipe,
    RowComponent,
    ColComponent,
    CardComponent,
    CardBodyComponent,
    TableDirective,
    ButtonDirective,
    SpinnerComponent
  ],
  templateUrl: './categories.component.html',
  styleUrls: ['./categories.component.scss']
})
export class CategoriesComponent implements OnInit {
  private fb = inject(FormBuilder);
  private adminService = inject(AdminService);

  categories = signal<CategoryDto[]>([]);
  loading = signal(false);
  saving = signal(false);
  deletingId = signal<number | null>(null);

  errorMessage = signal('');
  successMessage = signal('');
  searchTerm = signal('');

  showFormPanel = signal(false);
  isEditMode = signal(false);
  selectedCategoryId = signal<number | null>(null);

  form = this.fb.group({
    nom: ['', [Validators.required, Validators.minLength(2)]],
    description: ['']
  });

  filteredCategories = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();

    return this.categories().filter(category =>
      !term ||
      category.nom.toLowerCase().includes(term) ||
      (category.description || '').toLowerCase().includes(term)
    );
  });

  totalCategories = computed(() => this.categories().length);

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.adminService.getCategories().subscribe({
      next: (data) => {
        this.categories.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err?.error?.message || 'Erreur lors du chargement des catégories.');
      }
    });
  }

  setSearchTerm(value: string): void {
    this.searchTerm.set(value);
  }

  openCreatePanel(): void {
    this.isEditMode.set(false);
    this.selectedCategoryId.set(null);
    this.form.reset({
      nom: '',
      description: ''
    });
    this.showFormPanel.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  openEditPanel(category: CategoryDto): void {
    this.isEditMode.set(true);
    this.selectedCategoryId.set(category.id);
    this.form.reset({
      nom: category.nom,
      description: category.description || ''
    });
    this.showFormPanel.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  closePanel(): void {
    this.showFormPanel.set(false);
    this.form.reset({
      nom: '',
      description: ''
    });
  }

  saveCategory(): void {
    this.errorMessage.set('');
    this.successMessage.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.saving.set(true);

    if (this.isEditMode() && this.selectedCategoryId()) {
      const payload: UpdateCategoryDto = {
        nom: raw.nom ?? '',
        description: raw.description ?? ''
      };

      this.adminService.updateCategory(this.selectedCategoryId()!, payload).subscribe({
        next: () => {
          this.saving.set(false);
          this.successMessage.set('Catégorie modifiée avec succès.');
          this.closePanel();
          this.loadCategories();
        },
        error: (err) => {
          this.saving.set(false);
          this.errorMessage.set(err?.error?.message || 'Erreur lors de la modification.');
        }
      });
    } else {
      const payload: CreateCategoryDto = {
        nom: raw.nom ?? '',
        description: raw.description ?? ''
      };

      this.adminService.addCategory(payload).subscribe({
        next: () => {
          this.saving.set(false);
          this.successMessage.set('Catégorie ajoutée avec succès.');
          this.closePanel();
          this.loadCategories();
        },
        error: (err) => {
          this.saving.set(false);
          this.errorMessage.set(err?.error?.message || 'Erreur lors de l’ajout.');
        }
      });
    }
  }

  deleteCategory(category: CategoryDto): void {
    const confirmed = confirm(`Supprimer la catégorie "${category.nom}" ?`);
    if (!confirmed) return;

    this.deletingId.set(category.id);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.adminService.deleteCategory(category.id).subscribe({
      next: () => {
        this.deletingId.set(null);
        this.successMessage.set('Catégorie supprimée avec succès.');
        this.loadCategories();
      },
      error: (err) => {
        this.deletingId.set(null);
        this.errorMessage.set(err?.error?.message || 'Erreur lors de la suppression.');
      }
    });
  }

  get f() {
    return this.form.controls;
  }
}