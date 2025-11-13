import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { User } from '../../models/user';
import { UserService } from '../../services/user.service';

const FIELD_NAMES_ES: Record<string, string> = {
  firstName: 'Nombre',
  lastName: 'Apellido',
  email: 'Email',
  gender: 'Género',
  lastConnectedAddres: 'Ultima conexión'
};

@Component({
  selector: 'app-user-list',
  standalone: true,
  templateUrl: './user-list.html',
  styleUrl: './user-list.css',
  imports: [CommonModule, FormsModule]
})
export class UserList implements OnInit {

  users: User[] = [];

  selectedUser: User | null = null;
  showModal = false;

  newUser: User = {
    firstName: '',
    lastName: '',
    email: '',
    gender: '',
    lastConnectedAddres: ''
  };

  loading = false;
  errorMsg: string | null = null;

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.errorMsg = null;

    this.userService.getAll().subscribe({
      next: (data) => {
        this.users = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error cargando usuarios', err);
        this.errorMsg = 'Error cargando usuarios.';
        this.loading = false;
      }
    });
  }

  private normalizeAndValidateUser(user: User): boolean {
    user.firstName = (user.firstName || '').trim();
    user.lastName = (user.lastName || '').trim();
    user.email = (user.email || '').trim();
    user.gender = (user.gender || '').trim();
    user.lastConnectedAddres = (user.lastConnectedAddres || '').trim();

    const faltan: string[] = [];

    for (const key of Object.keys(user)) {
      const value = (user as any)[key];
      if (!value || !value.trim()) {
        if (FIELD_NAMES_ES[key]) {
          faltan.push(FIELD_NAMES_ES[key]);
        }
      }
    }

    if (faltan.length > 0) {
      this.errorMsg = 'Faltan completar los siguientes campos: ' + faltan.join(', ');
      return false;
    }

    this.errorMsg = null;
    return true;
  }

  createFromFooter(): void {
    const user: User = { ...this.newUser };

    if (!this.normalizeAndValidateUser(user)) return;

    this.userService.create(user).subscribe({
      next: () => {
        this.newUser = {
          firstName: '',
          lastName: '',
          email: '',
          gender: '',
          lastConnectedAddres: ''
        };
        this.loadUsers();
      },
      error: (err) => {
        console.error('Error creando usuario', err);
        this.errorMsg = 'No se pudo crear el usuario.';
      }
    });
  }

  openEditModal(u: User): void {
    this.errorMsg = null;
    this.selectedUser = { ...u };
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedUser = null;
  }

  saveEdit(): void {
    if (!this.selectedUser) return;

    const user: User = { ...this.selectedUser };

    if (!this.normalizeAndValidateUser(user)) {
      this.selectedUser = user;
      return;
    }

    this.userService.update(user).subscribe({
      next: () => {
        this.closeModal();
        this.loadUsers();
      },
      error: (err) => {
        console.error('Error actualizando usuario', err);
        this.errorMsg = 'No se pudo actualizar el usuario.';
      }
    });
  }

  delete(u: User): void {
    if (!confirm('¿Seguro que querés borrar este usuario?')) return;

    this.userService.delete(u).subscribe({
      next: () => this.loadUsers(),
      error: (err) => {
        console.error('Error borrando usuario', err);
        this.errorMsg = 'No se pudo borrar el usuario.';
      }
    });
  }
}
