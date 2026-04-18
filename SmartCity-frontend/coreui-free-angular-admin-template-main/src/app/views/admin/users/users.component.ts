import { CommonModule, DatePipe, NgClass } from '@angular/common';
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
import { CreateUserDto, UpdateUserDto, UserDto } from '../../../models/user.model';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DatePipe,
    NgClass,
    RowComponent,
    ColComponent,
    CardComponent,
    CardBodyComponent,
    TableDirective,
    ButtonDirective,
    SpinnerComponent
  ],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss']
})
export class UsersComponent implements OnInit {
  private fb = inject(FormBuilder);
  private adminService = inject(AdminService);

  users = signal<UserDto[]>([]);
  loading = signal(false);
  saving = signal(false);
  deletingId = signal<number | null>(null);

  errorMessage = signal('');
  successMessage = signal('');

  searchTerm = signal('');
  selectedRole = signal('ALL');

  showFormPanel = signal(false);
  isEditMode = signal(false);
  selectedUserId = signal<number | null>(null);

  form = this.fb.group({
    nom: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    motDePasse: [''],
    role: ['Citizen', [Validators.required]]
  });

  filteredUsers = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const role = this.selectedRole();

    return this.users().filter(user => {
      const matchesTerm =
        !term ||
        user.nom.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        user.role.toLowerCase().includes(term);

      const matchesRole = role === 'ALL' || user.role === role;

      return matchesTerm && matchesRole;
    });
  });

  totalUsers = computed(() => this.users().length);
  totalAdmins = computed(() => this.users().filter(u => u.role === 'Admin').length);
  totalAgents = computed(() => this.users().filter(u => u.role === 'Agent').length);
  totalCitizens = computed(() => this.users().filter(u => u.role === 'Citizen').length);

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.adminService.getUsers().subscribe({
      next: (data) => {
        this.users.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err?.error?.message || 'Erreur lors du chargement des utilisateurs.');
      }
    });
  }

  setSearchTerm(value: string): void {
    this.searchTerm.set(value);
  }

  setRoleFilter(value: string): void {
    this.selectedRole.set(value);
  }

  openCreatePanel(): void {
    this.isEditMode.set(false);
    this.selectedUserId.set(null);
    this.form.reset({
      nom: '',
      email: '',
      motDePasse: '',
      role: 'Citizen'
    });
    this.showFormPanel.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  openEditPanel(user: UserDto): void {
    this.isEditMode.set(true);
    this.selectedUserId.set(user.id);
    this.form.reset({
      nom: user.nom,
      email: user.email,
      motDePasse: '',
      role: user.role
    });
    this.showFormPanel.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  closePanel(): void {
    this.showFormPanel.set(false);
    this.form.reset({
      nom: '',
      email: '',
      motDePasse: '',
      role: 'Citizen'
    });
  }

  saveUser(): void {
    this.errorMessage.set('');
    this.successMessage.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.saving.set(true);

    if (this.isEditMode() && this.selectedUserId()) {
      const payload: UpdateUserDto = {
        nom: raw.nom ?? '',
        email: raw.email ?? '',
        role: raw.role ?? 'Citizen'
      };

      if (raw.motDePasse && raw.motDePasse.trim()) {
        payload.motDePasse = raw.motDePasse;
      }

      this.adminService.updateUser(this.selectedUserId()!, payload).subscribe({
        next: () => {
          this.saving.set(false);
          this.successMessage.set('Utilisateur modifié avec succès.');
          this.closePanel();
          this.loadUsers();
        },
        error: (err) => {
          this.saving.set(false);
          this.errorMessage.set(err?.error?.message || 'Erreur lors de la modification.');
        }
      });
    } else {
      const payload: CreateUserDto = {
        nom: raw.nom ?? '',
        email: raw.email ?? '',
        motDePasse: raw.motDePasse ?? '',
        role: raw.role ?? 'Citizen'
      };

      if (!payload.motDePasse.trim()) {
        this.saving.set(false);
        this.errorMessage.set('Le mot de passe est obligatoire.');
        return;
      }

      this.adminService.addUser(payload).subscribe({
        next: () => {
          this.saving.set(false);
          this.successMessage.set('Utilisateur ajouté avec succès.');
          this.closePanel();
          this.loadUsers();
        },
        error: (err) => {
          this.saving.set(false);
          this.errorMessage.set(err?.error?.message || 'Erreur lors de l’ajout.');
        }
      });
    }
  }

  deleteUser(user: UserDto): void {
    const confirmed = confirm(`Supprimer l'utilisateur "${user.nom}" ?`);
    if (!confirmed) return;

    this.deletingId.set(user.id);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.adminService.deleteUser(user.id).subscribe({
      next: () => {
        this.deletingId.set(null);
        this.successMessage.set('Utilisateur supprimé avec succès.');
        this.loadUsers();
      },
      error: (err) => {
        this.deletingId.set(null);
        this.errorMessage.set(err?.error?.message || 'Erreur lors de la suppression.');
      }
    });
  }

  getRoleBadgeClass(role: string): string {
    switch (role) {
      case 'Admin':
        return 'badge-admin';
      case 'Agent':
        return 'badge-agent';
      default:
        return 'badge-citizen';
    }
  }

  get f() {
    return this.form.controls;
  }
}