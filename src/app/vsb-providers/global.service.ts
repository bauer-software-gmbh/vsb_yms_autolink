import { Meta } from '@angular/platform-browser';
import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';
import { TranslateService } from '@ngx-translate/core';
import * as CryptoJS from 'crypto-js';

@Injectable()


export class GlobalService {

  public authtoken: any;
  public user_activities = null;
  public rerenderView = false;
  public schadensreportpath: string = "";

  public csp_content =
    " default-src 'none'; " +
    " frame-src 'self'; " +
    " script-src 'self' " +
    " 'sha256-iatrUZhk+su3NZLGTYfKNH0C2lqa0OiZYUaPp/fs2d4='   " +
    " 'sha256-hRWlS5p2a9GDt3E96Dv4rp/L/NVSs14D1miS0YTLmuc='   " +
    " 'sha256-bSvQNn7VHyLmY34XIrsYiPZ8Vd8pxy2e2qI0Kp+rFJw='   " +
    " 'sha256-/6VUb4O/YWr23HM7//4/3m/ov94edxyDZBByc0PYMH8='   " +
    " 'sha256-j/F7z5IAVACiRy7d10b1Y796KBr1KuewWQHmDaQ8kvs='   " +
    " 'sha256-puI266pRzi2zJxN9JGcSDLlotEhtqa6mkhvWpxeZ2dw=';   " +
    " style-src 'self' 'unsafe-inline'; " +
    " img-src 'self' data:; " +
    " connect-src 'self';" +
    " font-src 'self' data:; ";

  public tabelle_localeText = {

    noRowsToShow: this.translate.instant('AGGRID_KEINE_FAHRZEUGE_GEFUNDEN'),
    group: this.translate.instant('AGGRID_GRUPPIERUNG'),
    equals: this.translate.instant('AGGRID_GLEICH'),
    notEqual: this.translate.instant('AGGRID_UNGLEICH'),
    contains: this.translate.instant('AGGRID_BEINHALTET'),
    notContains: this.translate.instant('AGGRID_BEINHALTET_NICHT'),
    pinColumn: this.translate.instant('AGGRID_SPALTE_ANHEFTEN'),
    valueAggregation: this.translate.instant('AGGRID_GRUPPIERUNG'),
    autosizeThiscolumn: this.translate.instant('AGGRID_AUTOM._GRÖSSENANPASSUNG_AKTUELLE_SPALTE'),
    autosizeAllColumns: this.translate.instant('AGGRID_AUTOM._GRÖSSENANPASSUNG_ALLE_SPALTEN'),
    groupBy: this.translate.instant('AGGRID_GRUPPIEREN_NACH'),
    searchOoo: this.translate.instant('SUCHEN') + "...",
    ungroupBy: this.translate.instant('AGGRID_UNGRUPPIEREN_NACH'),
    resetColumns: this.translate.instant('AGGRID_SPALTENFILTER_ZURÜCKSETZEN'),
    andCondition: this.translate.instant('AGGRID_UND'),
    orCondition: this.translate.instant('AGGRID_ODER'),
    loadingOoo: this.translate.instant('AGGRID_DATEN_WERDEN_GELADEN'),
    expandAll: this.translate.instant('AGGRID_ALLEAUFKLAPPEN'),
    collapseAll: this.translate.instant('AGGRID_ALLESCHLIESSEN'),
    startsWith: this.translate.instant('AGGRID_STARTET_MIT'),
    endsWith: this.translate.instant('AGGRID_ENDET_MIT'),
    lessThan: this.translate.instant('AGGRID_KLEINER_ALS'),
    greaterThan: this.translate.instant('AGGRID_GRÖSSER_ALS'),
    lessThanOrEqual: this.translate.instant('AGGRID_KLEINER_GLEICH'),
    greaterThanOrEqual: this.translate.instant('AGGRID_GRÖSSER_GLEICH'),
    inRange: this.translate.instant('AGGRID_IM_BEREICH'),
    rowGroupColumnsEmptyMessage: this.translate.instant('AGGRID_ZIEHEN_SIE_DIE_SPALTE_ZUM_GRUPPIEREN_IN_DIESEN_BEREICH')
  };


  public REF01 = { "KUNDE": null, firma:"",mandant:"", system_ip: "", webkunde_bezeichnung: "", isGroupUser: false, login_benutzerid: "", berechtigung_benutzerid: "", login_benutzername: "", berechtigung_benutzername: "", berechtigung_webkundenid: "", berechtigungslevel_bezeichnung: "", berechtigungslevel: "", sprachcode: "", projektprogrammautorisierung: null };
  constructor(public meta: Meta, public storageService: StorageService, public translate: TranslateService) {
  }

  saveToken(auth_token) {
    this.storageService.setItem('yms_authtoken', auth_token);
  }

  encrypt(word): any {
    var key = CryptoJS.enc.Utf8.parse("kjnmfuri3458fzrm");
    var srcs = CryptoJS.enc.Utf8.parse(word);
    var encrypted = CryptoJS.AES.encrypt(srcs, key, { mode: CryptoJS.mode.ECB, padding: CryptoJS.pad.Pkcs7 });
    return encrypted.toString();
  }

  /**
   * Decrypt
  * @param word
  * @returns {*}
  */
  decrypt(word): any {
    var key = CryptoJS.enc.Utf8.parse("kjnmfuri3458fzrm");
    var decrypt = CryptoJS.AES.decrypt(word, key, { mode: CryptoJS.mode.ECB, padding: CryptoJS.pad.Pkcs7 });
    return CryptoJS.enc.Utf8.stringify(decrypt).toString();
  }

  removeCharacters(value, maxlength) {
    return (value.length > maxlength) ? value.substring(0, maxlength) : value;
  }

  deleteToken() {
    this.storageService.deleteItem('yms_authtoken');
  }


  MENU_ITEMS = [

    {
      id: '40',
      hidden: true,
      disable: false,
      name: this.translate.instant('STAMMDATEN'),
      url: '/stammdaten',
      children: []
    },

    {
      id: '63',
      hidden: true,
      disable: false,
      name: this.translate.instant('FAHRZEUGVERWALTUNG'),
      url: '/platztool',
      children: [],

    },

    {
      id: '70',

      hidden: true,
      disable: false,
      name: this.translate.instant('PLATZVERWALTUNG'),
      url: '/verwalten_plaetze',
      children: []
    },
    {
      id: '71',
      hidden: true,
      disable: false,
      name: this.translate.instant('PLATZZUORDNUNG'),
      url: '/verwalten_platzzuordnung',
      children: []
    },
    {
      id: '1',
      hidden: true,
      disable: false,
      name: 'AUSWERTUNGEN',
      icon: 'icon-puzzle',
      children: [
        {
          id: 'KONFIGURATOR',
          name: this.translate.instant('KONFIGURATOR'),
          url: '/auswertungen-konfigurator',
          hidden: true,
          disable: false,
        },
        {
          id: '59',
          name: this.translate.instant('KUNDENANSICHT'),
          url: '/auswertungen-kundenansicht',
          //  hidden: true,
          disable: false,
        }
      ]
    },


  ]

}

