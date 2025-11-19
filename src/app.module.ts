import { NgxLoadingSpinnerModule } from '@k-adam/ngx-loading-spinner';
import { AppComponent } from './app/app.component';
import { AgGridModule } from 'ag-grid-angular';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { GlobalsTmp } from './app/vsb-providers/globals';
import { StorageService } from './app/vsb-providers/storage.service';
import { DataService } from './app/vsb-providers/data.service';
import { AlertService } from './app/vsb-providers/alert.service';
import { GlobalService } from './app/vsb-providers/global.service';
import { AppSettings } from './app/vsb-providers/app.settings';
import { ValidationService } from './app/vsb-providers/validator.service';
import { ScriptLoaderService } from './app/_services/script-loader.service';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { LayoutModule } from './app/layouts/layout.module';
import { AppRoutingModule } from './app-routing.module';
import { ToastaModule } from 'ngx-toasta';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { AlertModule } from './app/alert.module';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Ng2Webstorage } from 'ngx-webstorage';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MbscRangeModule, MbscCalendarModule } from '@mobiscroll/angular';
import { NgModule } from "@angular/core";
import { AuthGuard } from './app/vsb-providers/authguard.service';

export function createTranslateLoader(http: HttpClient) {
 let app = new AppSettings();

  if (!app.remoteUri.includes("localhost"))
  {
    return new TranslateHttpLoader(http, app.remoteUri + '/assets/translation_yms/', '.json?nocache=' + (new Date()).getTime());
  }
    return new TranslateHttpLoader(http, './assets/translation_yms/', '.json');
  }

@NgModule({
  declarations: [
    AppComponent
  ],
  imports: [ 
    MbscRangeModule,
    MbscCalendarModule, 
    FormsModule,
    ReactiveFormsModule,
    BrowserModule,
    Ng2Webstorage,
    HttpClientModule,
    AlertModule,
    AgGridModule,
    AppRoutingModule,
    MatDatepickerModule,
    ToastaModule.forRoot(),
    LayoutModule,
    NgxLoadingSpinnerModule.forRoot(),
    TranslateModule.forRoot({
      loader: {
          provide: TranslateLoader,
          useFactory: (createTranslateLoader),
          deps: [HttpClient]
      }}),
  ],
  providers: [MatDatepickerModule, ScriptLoaderService, ValidationService, AppSettings, GlobalService, AlertService, AuthGuard,  DataService, StorageService, GlobalsTmp, AppComponent],


  bootstrap: [AppComponent]
})
export class AppModule { }

