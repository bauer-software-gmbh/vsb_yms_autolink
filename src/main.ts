import { AppModule } from './app.module';
import { AppSettings } from './app/vsb-providers/app.settings';
import { enableProdMode } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { environment } from './environments/environment';

import {LicenseManager} from "ag-grid-enterprise";
LicenseManager.setLicenseKey("CompanyName=Bauer Software GmbH,LicensedGroup=Bauer Software GmbH,LicenseType=MultipleApplications,LicensedConcurrentDeveloperCount=1,LicensedProductionInstancesCount=3,AssetReference=AG-030669,SupportServicesEnd=1_August_2023_[v2]_MTY5MDg0NDQwMDAwMA==d2843d0736777f6759bd21de28d11be6");
//LicenseManager.setLicenseKey("XXXXXXXXXXXX");

if (environment.production) {
  enableProdMode();
  let app = new AppSettings();

  if (!app.remoteUri.includes("localhost"))
  {
  window.console.log = function () { };   // disable any console.log debugging statements in production mode
  }
}

platformBrowserDynamic().bootstrapModule(AppModule)
  .catch(err => console.log(err));
