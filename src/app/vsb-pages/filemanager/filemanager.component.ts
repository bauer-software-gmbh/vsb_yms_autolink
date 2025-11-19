import { HttpParams } from '@angular/common/http';
import { DataService } from './../../vsb-providers/data.service';
import { ScriptLoaderService } from '../../_services/script-loader.service';
import { Component, OnInit } from '@angular/core';
import { GlobalService } from '../../vsb-providers/global.service';
import { TranslateService } from '@ngx-translate/core';

declare function  init_smart_file(benutzer_id,benutzerAdministrator_id, modul, sprache, emails_bekommen) : any;

@Component({
  selector: 'app-filemanager',
  templateUrl: './filemanager.component.html',
})
export class FileManager implements OnInit {

  constructor(private translate : TranslateService,public globalService : GlobalService, private _script: ScriptLoaderService, private dataService : DataService) { }

  ngOnInit() {
  }

  ngAfterViewInit(): void {

  init_smart_file("VSBSCHILD", "", "Angebot", "de", "true");

  }
}

