import { AppComponent } from './../../app.component';

import { HttpParams } from '@angular/common/http';
import { DataService } from './../../vsb-providers/data.service';
import { StorageService } from './../../vsb-providers/storage.service';
import { Router } from '@angular/router';
import { GlobalService } from './../../vsb-providers/global.service';

import { Component, AfterViewInit } from '@angular/core';

declare var $;

@Component({
  providers:[AppComponent],
  selector: '[app-header-mobil]',
  templateUrl: './app-header.component.html',
})
export class AppHeaderMobil {

  constructor(public storageService: StorageService, private router: Router, private dataService: DataService,
    private globalService: GlobalService, private appComponent : AppComponent) { }

}
