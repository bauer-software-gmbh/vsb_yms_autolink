import { AppSettings } from './../../vsb-providers/app.settings';
import { TranslateService } from '@ngx-translate/core';
import { AlertService } from './../../vsb-providers/alert.service';
import { Router } from '@angular/router';
import { AppHeader } from './../../layouts/app-header/app-header.component';
import { StorageService } from './../../vsb-providers/storage.service';
import { HttpParams } from '@angular/common/http';
import { DataService } from './../../vsb-providers/data.service';
import { ScriptLoaderService } from './../../_services/script-loader.service';
import { Component, OnInit, HostListener } from '@angular/core';
import { GlobalService } from './../../vsb-providers/global.service';
import { NgxLoadingSpinnerService  } from '@k-adam/ngx-loading-spinner';
import { visitSiblingRenderNodes } from '@angular/core/src/view/util';

declare var $: any;
declare var vsb: any;


@Component({
  selector: 'app-permission',
  templateUrl: './permission.component.html',
  providers: [AppHeader],
})
export class PermissionComponent implements OnInit {

  constructor(private spinnerService: NgxLoadingSpinnerService , private appSettings: AppSettings, private translate: TranslateService, private alertService: AlertService, private router: Router, private _script: ScriptLoaderService, public globalService: GlobalService, private dataService: DataService, private appHeader: AppHeader, public storageService: StorageService) { }

  @HostListener('click', ['$event'])
  onClick(event) {

    var timer = 1500;

    if (this.selectProgram == 61)
    {
      timer = 3000;
    }

    if (event.target.classList.contains('btn-speichern-hostlistener')) {
      setTimeout(() => {
        this.getBerechtigungList(false);
      }, timer);
    }
  }

  programm_title = "";
  modul_list: any;
  cis_progammme: any;
  benutzer_list: any;
  benutzer_list_default: any;
  gruppen_list: any;
  gruppen_list_default: any;
  modelselectedBenutzer = "";
  modelselectedBenutzer2 = "";
  selectedBenutzer: any;
  selectProgram = null;
  webkunden_list: any;
  selectedWebkunde = null;
  vsb_abc_dfg;

  ngOnInit() {

    this.modelselectedBenutzer = this.globalService.REF01.berechtigung_benutzerid;
    this.selectedBenutzer = this.globalService.REF01.berechtigung_benutzerid;



    this.selectedWebkunde = null;
    $('#webkundeSelect').selectpicker('refresh');

    this.getCISProgramme();
    this.getWebkundenList();



  }

  ngAfterViewInit(): void {

    this._script.load('./assets/js/scripts/form-plugins.js');
    this._script.load('./assets/vendors/jquery-ui-1.12.1/jquery-ui.js');
    this._script.load('./assets/js/app.js');
    this._script.load('./assets/vsb/js/mark.min.js');
    this._script.load('./assets/vsb/js/vsbsmart.js');


    vsb.sprache_mutliselect_javascript = this.globalService.REF01.sprachcode;

    $('body').on('click', function (e) {
      //did not click a popover toggle or popover
      if ($(e.target).data('toggle') !== 'popover'
        && $(e.target).parents('.popover.in').length === 0) {
        $('[data-toggle="popover"]').popover('hide');
      }
    });

    vsb.kons_berechtigung_aufheben = this.translate.instant("BERECHTIGUNG_AUFHEBEN");
    vsb.kons_speichern = this.translate.instant("SPEICHERN");
    vsb.kons_default_laden = this.translate.instant("DEFAULT_LADEN");

    vsb.s.system.CONTEXTPATH = this.appSettings.remoteUri + "/" + this.appSettings.tomcatName + "/";
    vsb.s.system.TOMCAT_PATH = this.appSettings.remoteUri;

  }


  filterBenutzer(input) {

    let val = input;

    this.benutzer_list = this.benutzer_list_default.filter(function (data) {
      //  return zone.toLowerCase().includes(val.toLowerCase());
      return data.loginid.toLowerCase().trim().indexOf(val.toLowerCase().trim()) !== -1 ||
        data.name.toLowerCase().trim().indexOf(val.toLowerCase().trim()) !== -1
    });
  }


  berechtigungLaden_LoginBenutzer() {
    this.modelselectedBenutzer = "";
    this.selectedBenutzer = this.globalService.REF01.login_benutzerid;
    this.globalService.REF01.berechtigung_benutzerid = this.selectedBenutzer;
    this.globalService.REF01.berechtigung_benutzername = this.globalService.REF01.login_benutzername;

    this.getBerechtigungList(true);

    this.selectedWebkunde = null;
    setTimeout(() => {
      $('#webkundeSelect').selectpicker('refresh');
    }, 500);
    // alert(  $('.selectpicker').selectpicker('refresh'));

  }

  openProgrammVorschau() {
    var vorschau_programm = "";

    if (this.selectedBenutzer.startsWith("wkn")) {
      this.alertService.addToast_Error(this.translate.instant("KEINE_VORSCHAU"), this.translate.instant("VORSCHAU_NICHT_MÖGLICH"));
      return;
    }

    for (let menu_item of this.globalService.MENU_ITEMS) {
      for (let sub_item of menu_item.children) {
        if (this.selectProgram == sub_item.id) {
          vorschau_programm = sub_item.url;
        }
      }
    }

    if (vorschau_programm != '') {
      //let url = this.router.createUrlTree(['vorschau_' + vorschau_programm])
      //window.open(url.toString(), '_blank');

      window.open('vorschau_' + vorschau_programm.replace("/", ""), '_blank');

    } else {
      this.alertService.addToast_Error(this.translate.instant("KEINE_VORSCHAU"), this.translate.instant("VORSCHAU_NICHT_MÖGLICH"));
    }

  }

  filterGruppe(input) {


    let val = input;

    this.gruppen_list = this.gruppen_list_default.filter(function (data) {
      //  return zone.toLowerCase().includes(val.toLowerCase());
      return data.name.toLowerCase().trim().indexOf(val.toLowerCase().trim()) !== -1;
    });
  }


  getCISProgramme() {
    this.getProgrammList();
  }


  openProgrammeInfoIcon() {
    $('#infoprogrammicon').attr('data-content', this.translate.instant("ALLGEMEINE_BERECHTIGUNGEN_KOENNEN_NUR_MIT_WEBKUNDE_FESTGELEGT_WERDEN"));
    setTimeout(() => {
      $('#infoprogrammicon').popover();
    }, 30);
  }


  openBerechtigung(modul, collapse_window) {
    var index_id = this.selectProgram + "_" + modul.modulindex;
    var target = "#jquery_uix_multiselect_execute_form" + index_id;

    var modulname_formatted = modul.modulname.replace(/'/g, "");
    var open_collapse_window = new Function(collapse_window.replace(modul.modulname, modulname_formatted));
    open_collapse_window();

    var interval_count = 0;
    var checkExist = setInterval(() => {
      interval_count += 1;
      if ($(target).length) {
        clearInterval(checkExist);
        this._script.load('./assets/vendors/jquery.uix.multiselect/js/jquery.uix.multiselect.min.js');
        this._script.load('./assets/vendors/jquery.uix.multiselect/js/locales/jquery.uix.multiselect_de.js');
        this._script.load('./assets/vendors/jquery.uix.multiselect/js/init.js');
      }

      if (interval_count === 900) {
        // falls nicht gefunden, vermeiden endless loop
        clearInterval(checkExist);
      }

    }, 20); // check every 100ms


    var abhaengigkeiten = JSON.parse(modul.abhaengigkeiten);

    var text_abhaengigkeiten = "";

    if (abhaengigkeiten.length > 0) {
      setTimeout(() => {
        if (abhaengigkeiten.length > 0) {
          text_abhaengigkeiten = "";

          for (let i = 0; i < abhaengigkeiten.length; i++) {
            text_abhaengigkeiten += abhaengigkeiten[i][0];

            if (i != abhaengigkeiten.length - 1) {
              text_abhaengigkeiten += ",";
            }
          }
        }
      }, 2500)
    }
  }

  getProgrammList() {

setTimeout(() => {
  let params = new HttpParams();

  this.dataService.call('BerechtigungGlobalView', 'getProgrammList', params).subscribe((data) => {


    if (data != null) {
      this.cis_progammme = data;
      //this.cis_progammme = this.cis_progammme.filter(item => item.smartid !== "61");


      this.cis_progammme.forEach((element) => {

        if (element.smartid == '61') {
          if (this.selectedBenutzer.startsWith("wkn")) {
            element.disabled = false;
          } else {
            if (this.selectProgram == '61') {
              this.selectProgram = null;
              this.modul_list = [];
            }
            element.disabled = true;
          }
        } else {
          element.disabled = false;
        }
      });



      setTimeout(() => {
        $('.selectpicker').selectpicker('refresh');
      }, 480);
    }
  })
}, 50);

   
  }

  getWebkundenList() {
    let params = new HttpParams();

    if (this.selectedBenutzer != this.globalService.REF01.login_benutzerid) {
      params = params.append("berechtigung_benutzer", this.selectedBenutzer)
    }

    this.dataService.call('BenutzerverwaltungView', 'getAllCustomers01_PermissionView', params).subscribe((data) => {


      if (data != null) {
        this.webkunden_list = data.webkunden_list;

        if (data.hasOwnProperty("berechtigung_webkundenid")) {

          setTimeout(() => {
            $('#webkundeSelect').selectpicker('refresh');

            this.selectedWebkunde = data.berechtigung_webkundenid;

            this.getGruppenList();
            this.getBenutzerList();

            setTimeout(() => {

              if (this.modelselectedBenutzer.startsWith("grp")) {
                $('[href="#tab-gruppen"]').tab('show');
              } else {

                $('[href="#tab-benutzer"]').tab('show');
              }
            }, 350);


          }, 100);

        }

      }
    })
  }


  webkundeSelected() {


    if (this.modelselectedBenutzer.startsWith("wkn")) {
      if (this.selectedWebkunde != this.modelselectedBenutzer) {
        this.modelselectedBenutzer = "";
        this.selectedBenutzer = "";
        this.spinnerService.hide();
        this.globalService.REF01.berechtigung_benutzerid = this.globalService.REF01.login_benutzerid;
      }
    }

    this.getGruppenList();
    this.getBenutzerList();

    setTimeout(() => {
      if (this.modelselectedBenutzer.startsWith("grp")) {
        $('[href="#tab-gruppen"]').tab('show');
      } else {

        $('[href="#tab-benutzer"]').tab('show');
      }
    }, 350);

    this.modul_list = [];
  }

  getBenutzerList() {
    let params = new HttpParams();
    params = params.append("customer", this.selectedWebkunde);

    this.dataService.call('BenutzerverwaltungView', 'getBenutzerList_Programmberechtigung', params).subscribe((data) => {

      if (data != null) {
        this.benutzer_list = data;
        this.benutzer_list_default = data;
      }
    });
  }

  getGruppenList() {
    let params = new HttpParams();
    params = params.append("customer", this.selectedWebkunde);

    this.dataService.call('BenutzerverwaltungView', 'getGroupsForCustomer01', params).subscribe((data) => {

      if (data != null) {
        this.gruppen_list = data;
        this.gruppen_list_default = data;
      }
    })
  }

  setSelectedBenutzer(profile) {

    this.spinnerService.show();

    this.cis_progammme.forEach((element) => {

      if (element.smartid == '61') {
        if (profile.startsWith("wkn") && this.selectedBenutzer != profile) {
          element.disabled = false;
        } else {
          if (this.selectProgram == '61') {
            this.selectProgram = null;
            this.modul_list = [];
          }
          element.disabled = true;
        }
      } else {
        element.disabled = false;
      }
    });

    setTimeout(() => {
      $('.selectpicker').selectpicker('refresh');
    }, 480);


    if (this.selectedBenutzer == profile) {
      this.modelselectedBenutzer = "";
      this.selectedBenutzer = this.globalService.REF01.login_benutzerid;
      this.globalService.REF01.berechtigung_benutzerid = this.selectedBenutzer;
      this.globalService.REF01.berechtigung_benutzername = this.globalService.REF01.login_benutzername;

      this.modul_list = [];
      this.selectProgram = null;

      this.getBerechtigungList(true);

      return;
    }

    this.selectedBenutzer = profile;
    this.getBerechtigungList(true);
  }

  getBerechtigungList(init_berechtigung_force) {

    this.programm_title = "";
    this.spinnerService.show();

    let params = new HttpParams();
    params = params.append('init_berechtigung_force', init_berechtigung_force);

    if (this.selectProgram == null || this.selectProgram.trim() == '') {
      params = params.append("prg", "38");
    } else {

      params = params.append("prg", this.selectProgram);
    }

    params = params.append("benutzerid", this.selectedBenutzer);

    this.dataService.call('BerechtigungGlobalView', 'berechtigung_program_dialog', params).subscribe((data) => {


      setTimeout(() => {
        this.spinnerService.hide();
      }, 220);

      if (data != null) {
        if (this.selectProgram != null) {
          this.modul_list = data.modul_list;
          this.programm_title = data.programm_title;
        }

        this.globalService.REF01.berechtigung_benutzerid = this.selectedBenutzer;
        this.globalService.REF01.berechtigung_benutzername = data.berechtigung_benutzername;

        this.getProgrammList();
      }
    }
    )
  }


  checkAbhaengigkeiten(modul) {
    var abhaengigkeiten = JSON.parse(modul.abhaengigkeiten);

    if (abhaengigkeiten.length > 0) {
      modul.text_abhaengigkeiten = "(";

      for (let i = 0; i < abhaengigkeiten.length; i++) {
        modul.text_abhaengigkeiten += abhaengigkeiten[i][0];

        if (i != abhaengigkeiten.length - 1) {
          modul.text_abhaengigkeiten += ", ";
        }
      }

      modul.text_abhaengigkeiten += ")";
      return true;
    }
    return false;
  }
}
