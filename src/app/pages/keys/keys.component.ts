import { Component } from '@angular/core';

@Component({
  selector: 'app-keys',
  templateUrl: './keys.component.html',
  styleUrls: ['./keys.component.scss'],
})
export class KeysComponent {
  sshKeys = [
    { name: 'token2/ruthenium', file: '/index/ssh/token2-ruthenium.pub' },
    { name: 'ruthenium', file: '/index/ssh/ruthenium.pub' },
    { name: 'onyx', file: '/index/ssh/onyx.pub' },
  ];
}
