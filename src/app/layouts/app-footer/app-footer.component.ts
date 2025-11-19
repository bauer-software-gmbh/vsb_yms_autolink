import { StorageService } from './../../vsb-providers/storage.service';
import { AppSettings } from './../../vsb-providers/app.settings';
import { Component } from '@angular/core';
import { GlobalService } from './../../vsb-providers/global.service';

@Component({
  selector: '[app-footer]',
  templateUrl: './app-footer.component.html'
})
export class AppFooter {

  constructor(private appSettings: AppSettings, public storageService : StorageService, public globalService  :GlobalService) { }

  copyright : string;
  version : string; 

  ngOnInit()
  {
    this.copyright = this.appSettings.vsb_copyright;
    this.version = this.appSettings.vsb_version;
  }

}
