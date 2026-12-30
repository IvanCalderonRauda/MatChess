import { Component } from '@angular/core';
import { userMock } from '../../mocks/user.mock';

@Component({
  selector: 'app-profile',
  standalone: true,
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile {
  readonly user = userMock;
  readonly initials = userMock.fullName
    .split(' ')
    .map((part) => part[0])
    .join('');
}
