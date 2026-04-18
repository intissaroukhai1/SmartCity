import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import {
  ButtonDirective,
  CardBodyComponent,
  CardComponent,
  ColComponent,
  RowComponent,
  SpinnerComponent
} from '@coreui/angular';
import { AdminService } from '../../../services/admin.service';
import { ProfileDto } from '../../../models/profile.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    RowComponent,
    ColComponent,
    CardComponent,
    CardBodyComponent,
    ButtonDirective,
    SpinnerComponent
  ],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  private adminService = inject(AdminService);

  loading = signal(false);
  uploading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  profile = signal<ProfileDto>({
    id: 0,
    nom: '',
    email: '',
    role: '',
    createdAt: '',
    photoUrl: ''
  });

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.adminService.getMyProfile().subscribe({
      next: (data: ProfileDto) => {
        this.profile.set(data);

        if (data.photoUrl) {
          localStorage.setItem('photo', `https://localhost:7239${data.photoUrl}`);
        }

        this.loading.set(false);
      },
      error: (err: any) => {
        this.loading.set(false);
        this.errorMessage.set(err?.error?.message || 'Erreur lors du chargement du profil.');
      }
    });
  }

  getFullPhotoUrl(): string {
    const photo = this.profile().photoUrl;

    if (!photo || !photo.trim()) {
      return 'assets/default-avatar.png';
    }

    if (photo.startsWith('http://') || photo.startsWith('https://')) {
      return photo;
    }

    return `https://localhost:7239${photo}`;
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'assets/default-avatar.png';
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    this.uploading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.adminService.uploadProfilePhoto(file).subscribe({
      next: (res: { message: string; photoUrl: string }) => {
        const fullPhotoUrl = `https://localhost:7239${res.photoUrl}`;

        this.profile.update(p => ({
          ...p,
          photoUrl: res.photoUrl
        }));

        localStorage.setItem('photo', fullPhotoUrl);

        this.uploading.set(false);
        this.successMessage.set('Photo mise à jour avec succès.');
        input.value = '';
      },
      error: (err: any) => {
        this.uploading.set(false);
        this.errorMessage.set(err?.error?.message || 'Erreur lors de la mise à jour de la photo.');
        input.value = '';
      }
    });
  }
}