import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

interface Tournament {
  id: number;
  name: string;
  location: string;
  countryCode: string;
  country: string;
  date: string;
  dateLabel: string;
  dateDay: string;
  dateRange: string;
  category: 'Open' | 'Femenino' | 'Juvenil';
  players: number;
  rounds: number;
  status: 'En curso' | 'Finalizado' | 'Inscripciones abiertas';
  favorite: boolean;
}

@Component({
  selector: 'app-home',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  search = '';
  selectedStatus = 'Todos';
  selectedCategory = 'Todas';

  readonly tournaments: Tournament[] = [
    {
      id: 1,
      name: 'XXI Abierto Internacional de León',
      location: 'León',
      countryCode: 'ES',
      country: 'España',
      date: '2026-12-04',
      dateLabel: '4-12 dic 2026',
      dateDay: '4',
      dateRange: '12 dic',
      category: 'Open',
      players: 148,
      rounds: 9,
      status: 'Inscripciones abiertas',
      favorite: true,
    },
    {
      id: 2,
      name: 'Copa Nacional Sub-20',
      location: 'Guadalajara',
      countryCode: 'MX',
      country: 'México',
      date: '2026-11-28',
      dateLabel: '28 nov - 4 dic 2026',
      dateDay: '28',
      dateRange: 'nov - dic',
      category: 'Juvenil',
      players: 96,
      rounds: 7,
      status: 'En curso',
      favorite: false,
    },
    {
      id: 3,
      name: 'Iberoamericano Femenino',
      location: 'Bogotá',
      countryCode: 'CO',
      country: 'Colombia',
      date: '2026-12-10',
      dateLabel: '10-15 dic 2026',
      dateDay: '10',
      dateRange: '15 dic',
      category: 'Femenino',
      players: 64,
      rounds: 7,
      status: 'Inscripciones abiertas',
      favorite: false,
    },
    {
      id: 4,
      name: 'Open Ciudad de Buenos Aires',
      location: 'Buenos Aires',
      countryCode: 'AR',
      country: 'Argentina',
      date: '2026-11-20',
      dateLabel: '20-23 nov 2026',
      dateDay: '20',
      dateRange: '23 nov',
      category: 'Open',
      players: 212,
      rounds: 9,
      status: 'Finalizado',
      favorite: true,
    },
    {
      id: 5,
      name: 'Festival Internacional de Lima',
      location: 'Lima',
      countryCode: 'PE',
      country: 'Perú',
      date: '2026-12-18',
      dateLabel: '18-21 dic 2026',
      dateDay: '18',
      dateRange: '21 dic',
      category: 'Open',
      players: 184,
      rounds: 7,
      status: 'Inscripciones abiertas',
      favorite: false,
    },
  ];

  get filteredTournaments(): Tournament[] {
    const search = this.search.trim().toLowerCase();

    return this.tournaments.filter((tournament) => {
      const matchesSearch =
        !search ||
        tournament.name.toLowerCase().includes(search) ||
        tournament.location.toLowerCase().includes(search) ||
        tournament.country.toLowerCase().includes(search);
      const matchesStatus =
        this.selectedStatus === 'Todos' ||
        tournament.status === this.selectedStatus;
      const matchesCategory =
        this.selectedCategory === 'Todas' ||
        tournament.category === this.selectedCategory;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }

  toggleFavorite(tournament: Tournament): void {
    tournament.favorite = !tournament.favorite;
  }
}
