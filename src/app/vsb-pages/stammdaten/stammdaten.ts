import { AlertService } from "../../vsb-providers/alert.service";
import { HttpParams } from "@angular/common/http";
import { ScriptLoaderService } from "../../_services/script-loader.service";
import {
  Component,
  OnInit,
  ViewChild,
  HostListener,
  SimpleChanges,
} from "@angular/core";
import { DataService } from "../../vsb-providers/data.service";
import { GlobalService } from "../../vsb-providers/global.service";
import { TranslateService } from "@ngx-translate/core";
import { NgxLoadingSpinnerService } from "@k-adam/ngx-loading-spinner";
import { formatDate, registerLocaleData } from "@angular/common";
import localeDe from "@angular/common/locales/de";
import {
  MbscFormOptions,
  MbscCalendarOptions,
  MbscSelectOptions,
} from "@mobiscroll/angular";
import { forEach } from "@angular/router/src/utils/collection";
//import { L } from "@angular/core/src/render3";
import { ActivatedRoute, Router } from "@angular/router";
import { GetRowIdParams, stringToArray } from "ag-grid-community";
import { AlertType } from "src/app/vsb-components/AlertComponent/alert";
import * as L from 'leaflet';

import { Observable, Subscriber } from 'rxjs';
declare var $;
declare var moment;
declare const WinBox: any;
@Component({
  selector: "app-fahrzeugaskunft",
  templateUrl: "./stammdaten.html",
  styleUrls: ["./stammdaten.scss"],
})
export class Stammdaten implements OnInit {
  @ViewChild("haupttabelleGrid") haupttabelleGrid;

  @ViewChild('selectedProgram', { static: true })  selectedProgram: any;

  @HostListener("window:resize", ["$event"])
  onResize(event) {
    this.haupttabelleGrid.api.sizeColumnsToFit();
  }

  DEBUG:boolean = true;
  tabGrid_localeText;
  addBtn: HTMLButtonElement;
  addBtn2: HTMLButtonElement;
  addBtn3: HTMLButtonElement;
  getRowId;
  rowGroupPanelShow;
  haupttabelle_defaultColDef;
  haupttabelle_columnTypes;
  haupttabelle_columnDefs;
  haupttabelle_sortObject;
  haupttabelle_rowData: any[];
  services_contextMenuItems;
  servicepakete_contextMenuItems;
  haupttabelle_contextMenuItems;
  haupttabelle_contextMenuItems2;

  haupttabelle_istLoeKz: Boolean = false;

  properties_berechtigung:String="000000000000";
  BERECH_NEU:number =0;
  BERECH_ANZEIGEN:number =1;
  BERECH_AENDERN:number =2;
  BERECH_KOPIEREN:number =3;
  BERECH_LOESCHEN:number =4;




  hauptTabs_berechtigung: any;
  externe_params: any = null;

  dialog_array: any = [];

  hauptTabs_speichern_berechtigung: any;
  hauptTabs_bearbeiten_berechtigung;
  readonly hauptTabs_ServicesPaket = 0;
  haupttabelle_selectedRow = null;
  haupttabelle_gridApi;
  haupttabelle_gridColumnApi;

  selectedProgramValue: any = null;

  haupt_tabelle_aktion = "standard";

  haupttabelle_anzahl_auftraege = "-";
  anzahl_rows = 0;

  haupttabelle_rowSelection;
  ST_PROGRAMM_AA_IDX_NAM_KEY_TEX = [];
  ST_PROGRAMM_A_IDX_NAM_KEY_TEX = null;

  // json: any = null;
  gruppen_beschreibung: String = "";

  dialog_form_options: MbscFormOptions = {
    theme: "ios",
    themeVariant: "light",
    lang: "de",
  };

  excelStyles;
  column_sql_filter = "";
  filter_save: any;
  refresh_button_disable = false;

  mbsc_select_multiselect_options: MbscSelectOptions = {
    select: 'multiple',
    touchUi: false,
    display:"bubble"
};

items = [{
  value: 1,
  text: 'Books'
}, {
  value: 2,
  text: 'Movies, Music & Games'
}, {
  value: 3,
  text: 'Electronics & Computers'
}, {
  value: 4,
  text: 'Home, Garden & Tools'
}, {
  value: 5,
  text: 'Health & Beauty'
}, {
  value: 6,
  text: 'Toys, Kids & Baby'
}, {
  value: 7,
  text: 'Clothing & Jewelry'
}, {
  value: 8,
  text: 'Sports & Outdoors'
}, {
  value: 9,
  text: 'Automotive & Industrial'
}];

  dateSettings: MbscCalendarOptions = {
    lang: "de",
    theme: "mobiscroll",
    display: "bubble",
  };

  //   myData = [
  //     { text: 'Atlanta', group: 'US', value: 'atl' },
  //     { text: 'Boston', group: 'US', value: 'bos' },
  //     { text: 'Bath', group: 'UK', value: 'bat' },
  //     { text: 'Bristol', group: 'UK', value: 'bri' },
  // ];

  myData = [
    { text: "Books", group: "US", value: 1 },
    { text: "Movies, Music & Games", group: "US", value: 2 },
    { text: "Electronics & Computers", group: "US", value: 3 },
    { text: "Home, Garden & Tools", group: "US", value: 4 },
    { text: "Health & Beauty", group: "US", value: 5 },
    { text: "Toys, Kids & Baby", group: "US", value: 6 },
    { text: "Clothing & Jewelry", group: "aa", value: 7 },
    { text: "Sports & Outdoors", group: "aa", value: 8 },
    { text: "Automotive & Industrial", group: "aa", value: 9 },
  ];

  remoteSettings = {
    display: "center",
    multiline: 2,
    height: 50,
    data: this.myData,
    filter: true,
  };

  names = [
    {
      text: "Abigail Hodges",
      value: 1,
    },
    {
      text: "Adam Robertson",
      value: 2,
    },
    {
      text: "Adrian Mackay",
      value: 3,
    },
    {
      text: "Adrian Springer",
      value: 4,
    },
    // Showing partial data. Download full source.
  ];

  localSettings = {
    display: "center",
    filter: true,
  };
  haupttabelle_rowClassRules = {
    "haupttabelle-geloeschte": (params) => {
      if (this.haupt_tabelle_aktion == "loekz") {
        return true;
      }
    },
  };

  minDate: Date = new Date();

  constructor(
    private translate: TranslateService,
    private _script: ScriptLoaderService,
    public globalService: GlobalService,
    private dataService: DataService,
    private alertService: AlertService,
    private spinnerService: NgxLoadingSpinnerService,
    private router: Router,
    private activatedroute: ActivatedRoute
  ) {
    this.haupttabelle_rowSelection = "single";
    this.rowGroupPanelShow = "always";

    this.getRowId = (params: GetRowIdParams) => {
      return params.data.ROW_NUMBER;
    };

    this.tabGrid_localeText = {
      noRowsToShow: this.translate.instant("KEINE_DATEN_VORHANDEN"),
    };

    registerLocaleData(localeDe, "de");

    this.excelStyles = [
      {
        id: "header",
        interior: {
          color: "#800001",
          pattern: "Solid",
        },
        font: {
          bold: true,
          color: "#F5F5F5",
        },
      },
    ];

    this.haupttabelle_defaultColDef = {
      resizable: true,
      editable: false,
      sortable: true,
      floatingFilter: true,
      filterParams: {
        suppressAndOrCondition: true,
      },
      enableRowGroup: true,
      suppressMenu: false,
    };

    this.haupttabelle_columnTypes = {
      euDateColumn: {
        valueFormatter: euCellRenderer,
        filterParams: {
          // provide comparator function
          comparator: function (filterLocalDateAtMidnight, cellValue) {
            var dateAsString = cellValue;
            if (dateAsString == null) return 0;

            // In the example application, dates are stored as dd/mm/yyyy
            // We create a Date object for comparison against the filter date
            var dateParts = dateAsString.split("-");
            var day = Number(dateParts[2]);
            var month = Number(dateParts[1]) - 1;
            var year = Number(dateParts[0]);

            var cellDate = new Date(year, month, day);
            if (cellDate < filterLocalDateAtMidnight) {
              return -1;
            } else if (cellDate > filterLocalDateAtMidnight) {
              return 1;
            } else {
              return 0;
            }
          },
        },
      },
    };
  }

  get_ContextMenuItems(
    dialog,
    params,
    tab,
    tabelle_id,
    haupt_tabelle_aktion,
    all_contextmenu_aktionen_definition,
    geloeschte: boolean
  ) {
    //  alert(dialog.geloeschte);

    if (params.node) {
      if (!params.node.isSelected()) {
        params.node.setSelected(true);
      }

      // let geloeschte = false;

      // if (tab)
      // {
      //   geloeschte = tab.geloeschte;
      // }

      var result = [];
      for (var key in all_contextmenu_aktionen_definition) {
        let command = all_contextmenu_aktionen_definition[key];
        let key_local = key;
        let isReaktivieren = geloeschte && key == "LOESCHEN";
        let name;

        if (isReaktivieren) {
          name = this.translate.instant("REAKTIVIEREN");

        } else {
          name = this.translate.instant(key);
        }

      if (geloeschte && key != "LOESCHEN"){
        continue;
      }
        result.push({
          name: name,
          action: () => {
            if (command == "thisDialog") {
              let dialog_callback = null;

              if (tab) {
                if (dialog != null) {
                  dialog_callback = () => {


                    this.setTabGridContent(dialog, tab, tab.geloeschte);
                  };
                }
              }





              this.set_Dialog(
                key_local,
                JSON.stringify(params.node.data),
                tabelle_id,
                key_local == "LOESCHEN" ? true : false,
                isReaktivieren,
                null,
                dialog_callback
              );





            } else {
              const url = this.router.serializeUrl(
                this.router.createUrlTree(["/stammdaten"], {
                  queryParams: {
                    command: command[0],
                    params: JSON.stringify(this.selectedRows),
                  },
                })
              );
              let tochter = window.open(url, "_blank");

              //   tochter.getElementById();
            }
          },
          icon: this.getAktionIcons(key_local, isReaktivieren),
          //icon: '<i class="fa fa-eye" aria-hidden="true"></i>'
        });

      }

      return result;
    }

    //return result;
  }

  ContextMenuItemsNeu() {}

  neu_HauptDialog_offen() {
    this.set_Dialog(
      "NEU",
      "",
      this.ST_PROGRAMM_A_IDX_NAM_KEY_TEX.value,
      false,
      false,
      null,
      null
    );
  }

  ngOnInit() {



    let command = this.activatedroute.snapshot.queryParamMap.get("command");
    if (command == null) {
      setTimeout(() => {
        //STKDPP KDD_DIL STKTRP STGKZP STK03P STK02P STK01P STKDNP STHAEP SYPARP STLKWP STDILP KDD_DIL STKDDP STKSPP STPERP STFPTP STFPZP STELKP STOVKP STOVKP

        //STADRP


     //  this.selectedProgramValue = "STKDDP";

        this.set_HauptTabelle_init();
      }, 500);
    } else {
      // setTimeout(() => {
      //   this.externe_params =
      //     this.activatedroute.snapshot.queryParamMap.get("params");
      //   this.ST_PROGRAMM_A_IDX_NAM_KEY_TEX = ["", command]; //STKDPP
      //   this.haupt_tabelle_aktion == "standard";
      //   this.set_HauptTabelle01();
      // }, 100);
    }
  }

  ngAfterViewInit(): void {

    this.getStammdatenProgrammeList();

    if (this.haupttabelleGrid.api)
    {
     this.haupttabelleGrid.api.hideOverlay();
     }

 
  //   this.selectedProgram.instance.open();
     setTimeout(() => {
   //let obj:any =  document.getElementById('selectedProgramId');
   //alert(this.selectedProgram);
   //this.selectedProgramValue.open();
   this.selectedProgram.instance.show();
    }, 1000);

/* setTimeout(() => {
  this.loadMap();
}, 6000); */
   


  }

  haupttabelle_onGridReady() {
    this.addFilterChangeEvent(this.haupttabelleGrid, null, null);
  }

  set_HauptTabelle() {
    //alert(4)
    if (this.ST_PROGRAMM_A_IDX_NAM_KEY_TEX == null) {
    //  this.alertService.addToast_Info("Wählen Sie bitte ein Programm aus!", "");
      this.spinnerService.hide();
      return;
    }

    let params = new HttpParams();

    this.haupttabelleGrid.api.showLoadingOverlay();


    if (this.haupttabelle_sortObject != null) {
      params = params.append(
        "sort_columnId",
        this.haupttabelle_sortObject.colId
      );
      params = params.append("sort", this.haupttabelle_sortObject.sort);
    } else {
      params = params.append("sort_columnId", null);
      params = params.append("sort", null);
    }

    params = params.append(
      "column_sql_filter",
      encodeURIComponent(this.globalService.encrypt(this.column_sql_filter))
    );
    params = params.append(
      "programmName",
      this.ST_PROGRAMM_A_IDX_NAM_KEY_TEX.value
    );
    params = params.append(
      "programmIndex",
      this.ST_PROGRAMM_A_IDX_NAM_KEY_TEX.idi
    );
    let geloescht: boolean = this.haupt_tabelle_aktion == "loekz";

    //   if (this.haupt_tabelle_aktion == "loekz")
    params = params.append("geloescht", geloescht.toString());
    //   else params = params.append("geloescht", "false");

    if (this.externe_params == null)
      params = params.append("externe_params", "");
    else params = params.append("externe_params", this.externe_params);

    this.dataService
      .call("StammdatenBodyView", "getHauptTabelle", params)
      .subscribe((data) => {
        this.haupttabelleGrid.api.hideOverlay();
        this.refresh_button_disable = false;

        if (data != null) {
          console.log("HAUPTABFRAGE");
          console.log(data);

          for (let columndef of data.columndef) {
            columndef.headerName = this.translate.instant(columndef.field);
          //  alert(JSON.stringify(columndef));
          }

          if (this.haupttabelle_columnDefs == null) {
            this.haupttabelle_columnDefs = data.columndef;
            // this.haupttabelleGrid.api.setColumnDefs(data.columndef);
          }

          // this.addFilterChangeEvent(this.haupttabelleGrid, null, null);

          if (this.haupttabelleGrid.api !== undefined) {
            var filters = this.haupttabelleGrid.api.getFilterModel();
          }

          console.log(filters);

          this.haupttabelleGrid.api.setRowData(data.rowdata);
          this.haupttabelleGrid.api.setFilterModel(filters);

          setTimeout(() => {
            this.onresize(
              this.haupttabelleGrid.api,
              this.haupttabelleGrid.columnApi,
              this.haupttabelle_columnDefs
            );
          }, 200);

          this.haupttabelle_anzahl_auftraege =
            this.haupttabelleGrid.api.getDisplayedRowCount();
          this.anzahl_rows = this.haupttabelleGrid.api.getDisplayedRowCount();
        }

        this.externe_params = null;
        this.get_ContextMenu(
          null,
          null,
          "getAktionen",
          this.ST_PROGRAMM_A_IDX_NAM_KEY_TEX.value,
          geloescht
        );
      });
  }

  keyAllFelderList_local_A: any[] = null;

  onGridReady_tabGrid(dialog: any, tab: any, tabGrid) {
    // DOM Referenz von Grid in Struktur speichern
    tab.tabGrid = tabGrid;

    if (tab.tabelle_id == "") {
      return;
    }

    tab.getRowId = (params: GetRowIdParams) => {
      return params.data.ROW_NUMBER;
    };

    this.addFilterChangeEvent(tab.tabGrid, dialog, tab);

    this.setTabGridContent(dialog, tab, tab.geloeschte);
  }

  setTabGridContent(dialog: any, tab, geloeschParamAktionChange: boolean) {
    tab.geloeschte = geloeschParamAktionChange;
    let params = new HttpParams();

    let keyAllFelderList_local_A = dialog.keyAllFelderList;
    //  alert(keyAllFelderList_local_A)
    if (keyAllFelderList_local_A) {
      this.keyAllFelderList_local_A = keyAllFelderList_local_A;
      let newObj = {};

      this.keyAllFelderList_local_A = keyAllFelderList_local_A;
      for (let index = 0; index < keyAllFelderList_local_A.length; index++) {
        const element = keyAllFelderList_local_A[index];
        newObj[element] = this.getValue(element, dialog.tabs[0].content);
      }

      params = params.append("externe_params", JSON.stringify(newObj));
    }

    if (tab.column_sql_filter != undefined && tab.column_sql_filter != null) {
      params = params.append(
        "column_sql_filter",
        encodeURIComponent(this.globalService.encrypt(tab.column_sql_filter))
      );
    }

    if (tab.hasOwnProperty("sortObject") && tab.sortObject != null) {
      params = params.append("sort_columnId", tab.sortObject.colId);
      params = params.append("sort", tab.sortObject.sort);
    } else {
      params = params.append("sort_columnId", null);
      params = params.append("sort", null);
    }

    params = params.append("programmName", tab.tabelle_id);


    //alert(tab.externe_params)
    // params = params.append("programmName", this.ST_PROGRAMM_A_IDX_NAM_KEY_TEX.value);
    // params = params.append("programmIndex", this.ST_PROGRAMM_A_IDX_NAM_KEY_TEX.idi);

    // if (this.haupt_tabelle_aktion == "loekz")
    //   params = params.append("geloescht", "true");
    // else params = params.append("geloescht", "false");

    // if (this.externe_params == null)
    //   params = params.append("externe_params", "");
    // else params = params.append("externe_params", this.externe_params);
    //alert(tab.geloeschte)
    params = params.append("geloescht", geloeschParamAktionChange.toString());

    this.dataService
      .call("StammdatenBodyView", "getHauptTabelle", params)
      .subscribe((data) => {
        this.haupttabelleGrid.api.hideOverlay();
        tab.tabGrid;
        this.refresh_button_disable = false;

        if (data != null) {
          console.log("HAUPTABFRAGE");
          console.log(data);

          for (let columndef of data.columndef) {
            columndef.headerName = this.translate.instant(columndef.field);
          }

          if (tab.columnDefs == null) {
            tab.columnDefs = data.columndef;
          }

          //    this.addFilterChangeEvent(tab.tabGrid, dialog, tab);

          if (tab.tabGrid.api !== undefined) {
            var filters = tab.tabGrid.api.getFilterModel();
          }

          tab.rowData = data.rowdata;
          tab.tabGrid.api.setFilterModel(filters);onclose

          setTimeout(() => {
            this.onresize(
              tab.tabGrid.api,
              tab.tabGrid.columnApi,
              tab.columnDefs
            );
          }, 200);
        }

        this.externe_params = null;

        this.get_ContextMenu(
          dialog,
          tab,
          "getAktionen",
          tab.tabelle_id,
          geloeschParamAktionChange
        );
      });
  }

  set_Dialog(
    dialogtyp: string,
    data_param: any,
    tabelle_id: string,
    geloeschte: boolean,
    isReaktivieren:boolean,
    dialog: any,
     dialog_callback: any
  ) {

   this.spinnerService.show();

    let params = new HttpParams();

    if (dialog != null) {
      if (this.keyAllFelderList_local_A) {
        let newObj = {};

        for (
          let index = 0;
          index < this.keyAllFelderList_local_A.length;
          index++
        ) {
          const element = this.keyAllFelderList_local_A[index];
          newObj[element] = this.getValue(element, dialog.tabs[0].content);
        }
        params = params.append("externe_params", JSON.stringify(newObj));
      }
    }

    params = params.append("dialogtyp", dialogtyp);
    params = params.append("name", tabelle_id);
    params = params.append("geloeschte", geloeschte + "");
    params = params.append("param", data_param);

    this.dataService
      .call("StammdatenBodyView", "getDialog", params)
      .subscribe((data) => {
        // this.haupttabelleGrid.api.hideOverlay();
        this.refresh_button_disable = false;

        if (data != null) {
          console.log("HAUPTABFRAGE");
          console.log(data);
          this.getDialogPopup(dialogtyp, data_param, data, isReaktivieren, dialog_callback);

          for (let tab_index in data.tabs) {
            let tab = data.tabs[tab_index];

            this.checkFelderPlausi(null,tab, tab.aktion);
          }
        }
      });
  }


/*   checkFelderPlausi(feld,tab) {
if (feld){
  const all_ref = feld.all_ref;
  if (all_ref != "") {
   const A = all_ref.split(";");
    if (A[0] == "FRONTEND"){
      if (A[1] == "SETVALUE"){
        let ref = this.sucheFelderRef(A[2], tab.content);
        if (ref != null) {
          let result = feld.data_list.filter((obj) => {
            return obj.value === feld.value;
          });
         let text = result[0].text.split("]")[0];
          ref.value = text.substring(1)
          return null;
        }
      }
      return null;
    }
  }
  }

    if (!(tab.checkFelderPlausi))
return;

    let callback = (data_callback) => {
      if (data_callback.list && data_callback.list.length > 0) {
        for (const key in data_callback.list) {
          let object = data_callback.list[key];

      //    alert(JSON.stringify(object))
          // checkFelderPlausiTyp -> disabled oder required

          let checkFelderPlausiTyp =  object.checkFelderPlausiTyp;

         if (checkFelderPlausiTyp == null && !object.hasOwnProperty("felder"))
         {
          return;
         }

          for (const key1 in object.felder) {
            let ref = this.sucheFelderRef(key1, tab.content);

            if (ref != null) {
            //  alert(object.felder[key1])
              ref[checkFelderPlausiTyp] = object.felder[key1];

              if (ref.disabled  || (!ref.visible))
              {
                if (ref.typ == "I" || ref.typ == "O") {
                  ref.value = 0;
                } else if (ref.typ == "D") {
                } else if (ref.typ == "T") {
                } else {
                  ref.value = '';
                }
              }
            }
          }
        }
      }
    };

    this.executeAktionAufServerAllFunc(
      tab.tabelle_id,
      "all",
      "checkFelderPlausi",
      tab.aktion,
      "",
      JSON.stringify(tab),
      callback
    );
  }
 */
  checkFelderPlausi(feld, tab, aktion: string) {

    if (feld) {
      try {

        const all_ref = feld.all_ref;
        if (all_ref != "") {
          const A = all_ref.split(";");
          if (A[0] == "FRONTEND") {
            if (A[1] == "SETVALUE") {
              let ref = this.sucheFelderRef(A[2], tab.content);
              if (ref != null) {
                let result = feld.data_list.filter((obj) => {
                  return obj.value === feld.value;
                });
                let text = result[0].text.split("]")[0];
                ref.value = text.substring(1)
                //   return null;
              }
            }
            // return null;
          }
        }
      } catch (e) { }
    }

    //alert(tab.checkFelderPlausi)
    // alert(555333)
    if (!(tab.checkFelderPlausi))
      return;

    let callback = (data_callback) => {
      if (data_callback.list && data_callback.list.length > 0) {
        for (const key in data_callback.list) {
          let object = data_callback.list[key];

          // checkFelderPlausiTyp -> disabled, required, set or clear 

          let checkFelderPlausiTyp = object.checkFelderPlausiTyp;

          if (checkFelderPlausiTyp == null) {
            return;
          }
         // alert(JSON.stringify(object.feldname_value_list))
          if (checkFelderPlausiTyp == 'set') {
            for (let feld_obj of object.feldname_value_list) {

             // alert(feld_obj.feldname +"/"+ feld_obj.value)

              let feld_ref = this.sucheFelderRef(feld_obj.feldname, tab.content);
              if (feld_ref == null)
                continue;

              feld_ref.value = feld_obj.value;
              feld_ref.data_list = [];

              if (feld_obj.value != null && feld_obj.value.toString().length > 0) {

                const newItem = { text: feld_obj.description, value: feld_obj.value };
                feld_ref.data_list.push(newItem);
                let description = feld_obj.description;

                if (description && description != "") {

                  if (description.startsWith("EXTRALOGIK")) {

                    let all_ref_A = description.split("&");
                    if (all_ref_A[1] == "EXECUTE_F4_ONCHANGE") {
                      description = all_ref_A[3];

                      let neuObjFeld = { value: null, all_ref: null };
                      neuObjFeld.all_ref = all_ref_A[2];//"STADRP;R"
                      neuObjFeld.value = feld_obj.value;


                      
                      this.execute_f4_onChange(neuObjFeld, tab);
                    }

                  }


                  this.alertService.addToast_Warning_timeout("", description, 10000);

                }
              }

              //   alert(feld_ref.felder)

              this.execute_f4_function_init(
                null,
                feld_ref.felder,
                "list_f4",
                feld_ref,
                tab
              );
            }
          }

          if (object.felder) {
            for (const key1 in object.felder) {

              let ref = this.sucheFelderRef(key1, tab.content);

              if (ref != null) {
                ref[checkFelderPlausiTyp] = object.felder[key1];

                if (ref.disabled || (!ref.visible) || ref.clear) {
                  if (ref.typ == "I" || ref.typ == "O") {
                    ref.value = 0;
                  } else if (ref.typ == "D") {
                  } else if (ref.typ == "T") {
                  } else {
                    ref.value = '';
                  }


                  if (ref.hasOwnProperty("data_list")) {
                    // alert(444)
                    ref.data_list = [];
                  }


                }
              }
            }
          }
        }
      }
    };

    let feldParam = null;
    if (feld) {
      feldParam = feld.felder;
    }

    this.executeAktionAufServerAllFunc(
      tab.tabelle_id,
      "all",
      "checkFelderPlausi",
      aktion,
      feldParam,
      JSON.stringify(tab),
      callback
    );
  }
  checkFelderPlausi_alte_zu_loeschen(feld,tab,aktion:string) {

    if (feld){
      const all_ref = feld.all_ref;
      if (all_ref != "") {
       const A = all_ref.split(";");
        if (A[0] == "FRONTEND"){
          if (A[1] == "SETVALUE"){
            let ref = this.sucheFelderRef(A[2], tab.content);
            if (ref != null) {
              let result = feld.data_list.filter((obj) => {
                return obj.value === feld.value;
              });
             let text = result[0].text.split("]")[0];
              ref.value = text.substring(1)
              return null;
            }
          }
          return null;
        }
      }
      }
     
        if (!(tab.checkFelderPlausi))
    return;
     
        let callback = (data_callback) => {
          if (data_callback.list && data_callback.list.length > 0) {
            for (const key in data_callback.list) {
              let object = data_callback.list[key];
     
              // checkFelderPlausiTyp -> disabled, required, set or clear 
     
              let checkFelderPlausiTyp =  object.checkFelderPlausiTyp;
            
             if (checkFelderPlausiTyp == null)
             {
              return;
             }

             if (checkFelderPlausiTyp == 'set')
             {
                for (let feld_obj of object.feldname_value_list) 
                {
                  let feld_ref = this.sucheFelderRef(feld_obj.feldname, tab.content);

                  feld_ref.value = feld_obj.value;
                  feld_ref.data_list = [];

                  if (feld_obj.value != null && feld_obj.value.toString().length > 0) 
                   {
                 //   alert("22 "+ feld_obj.value.toString());
                    const newItem = { text: feld_obj.description, value: feld_obj.value };
                    feld_ref.data_list.push(newItem);
                   }

                 //   alert(feld_ref.felder)

                     this.execute_f4_function_init(
                      null,
                      feld_ref.felder,
                      "list_f4",
                      feld_ref,
                      tab
                    ); 
                }
             }

             if (object.felder)
             {
              for (const key1 in object.felder) {

                let ref = this.sucheFelderRef(key1, tab.content);
     
                if (ref != null) {
                  ref[checkFelderPlausiTyp] = object.felder[key1];
     
                  if (ref.disabled  || (!ref.visible) || ref.clear)
                  {
                    if (ref.typ == "I" || ref.typ == "O") {
                      ref.value = 0;
                    } else if (ref.typ == "D") {
                    } else if (ref.typ == "T") {
                    } else {
                      ref.value = '';
                    }


                    if (ref.hasOwnProperty("data_list"))
                    {
                     // alert(444)
                    ref.data_list = [];
                    }


                  }
                }
              }
            } 
            }
          }
        };
     
        let feldParam = null;
        if (feld) {
          feldParam =  feld.felder;
        }

        this.executeAktionAufServerAllFunc(
          tab.tabelle_id,
          "all",
          "checkFelderPlausi",
          aktion,
          feldParam,
          JSON.stringify(tab),
          callback
        );
      }


  ZU_loesCHEN_checkFelderPlausi___________(feld,tab) {

    if (feld){
      const all_ref = feld.all_ref;
      if (all_ref != "") {
       const A = all_ref.split(";");
        if (A[0] == "FRONTEND"){
          if (A[1] == "SETVALUE"){
            let ref = this.sucheFelderRef(A[2], tab.content);
            if (ref != null) {
              let result = feld.data_list.filter((obj) => {
                return obj.value === feld.value;
              });
             let text = result[0].text.split("]")[0];
              ref.value = text.substring(1)
              return null;
            }
          }
          return null;
        }
      }
      }
     
        if (!(tab.checkFelderPlausi))
    return;
     
        let callback = (data_callback) => {
          if (data_callback.list && data_callback.list.length > 0) {
            for (const key in data_callback.list) {
              let object = data_callback.list[key];
     
              // checkFelderPlausiTyp -> disabled oder required
     
              let checkFelderPlausiTyp =  object.checkFelderPlausiTyp;

            
             if (checkFelderPlausiTyp == null)
             {
              return;
             }
     

             if (checkFelderPlausiTyp == 'set')
             {
           //   alert(JSON.stringify(object.feldname_value_list));
     
                for (let feld_obj of object.feldname_value_list) 
                {
                  let feld_ref = this.sucheFelderRef(feld_obj.feldname, tab.content);
                  feld_ref.value = feld_obj.value;
                  feld_ref.data_list = [];

                  alert(33);

                   const newItem = { text: feld_obj.description, value: feld_obj.value };
                    feld_ref.data_list.push(newItem);

                 //   alert(feld_ref.felder)

                     this.execute_f4_function_init(
                      null,
                      feld_ref.felder,
                      "list_f4",
                      feld_ref,
                      tab
                    ); 


                }




             }

             if (object.felder)
             {
              for (const key1 in object.felder) {

                let ref = this.sucheFelderRef(key1, tab.content);
     
                if (ref != null) {
                  ref[checkFelderPlausiTyp] = object.felder[key1];
     
                  if (ref.disabled  || (!ref.visible))
                  {
                    if (ref.typ == "I" || ref.typ == "O") {
                      ref.value = 0;
                    } else if (ref.typ == "D") {
                    } else if (ref.typ == "T") {
                    } else {
                      ref.value = '';
                    }
                  } else if (ref.clear){

                    ref.value = '';

                    if (ref.hasOwnProperty("data_list"))
                    {
                     // alert(444)
                    ref.data_list = [];
                    }

                  }
                }
              }
            } 
            }
          }
        };
     
        let paraSicher= null ;
        if (feld)
        paraSicher =  feld.felder;



        this.executeAktionAufServerAllFunc(
          tab.tabelle_id,
          "all",
          "checkFelderPlausi",
          tab.aktion,
          paraSicher,
          JSON.stringify(tab),
          callback
        );
      }


  set_DialogExtern(
    dialog: any,
    dialogtyp: string,
    tabelle_id: string,
    geloeschte: boolean,
    isReaktivieren : boolean,
    feld: any,
    data_param: any
  ) {



    this.spinnerService.show();

    // alert("set_Dialog "+tabelle_id );
    let params = new HttpParams();
    params = params.append("dialogtyp", dialogtyp);
    params = params.append("tabelle_id", tabelle_id);
    params = params.append("geloeschte", geloeschte + "");

    params = params.append("param", data_param);
    params = params.append("felder", feld.felder);
    params = params.append("value", feld.value);

    this.dataService
      .call("StammdatenBodyView", "getDialogExtern", params)
      .subscribe((data) => {
        // this.haupttabelleGrid.api.hideOverlay();
        this.refresh_button_disable = false;

        if (data != null) {
          console.log("HAUPTABFRAGE");
          console.log(data);
          this.getDialogPopup(
            dialogtyp,
            data_param,
            data,
            isReaktivieren,
            dialog.dialog_callback
          );
        }
      });
  }

  getWinboxColor(geloeschte, hatZweiOderMehrTabs) {
    let farbe = geloeschte ? "winbox-danger" : "winbox-primary";
   // console.log(geloeschte);

    if (!geloeschte) {
      /*if (!hatZweiOderMehrTabs){

        farbe = "winbox-secondary"

      }  */
    }

    return farbe;
  }





    createNeuWinBox(data, random_id, farbe, aktuelleBreiteDialog){
     return new WinBox(
        data.title, // +  " (" + this.translate.instant(data.aktion) + ") ",
        {
          x: "center",
          fullscreen: false,
          y: "center",
          width: this.calculateWinBoxWidth(data.tabs[0].anzahl_spalten),
          height: "80%",
          class: farbe + " no-full",
  
          onclose: () => {
            this.dialog_array = this.dialog_array.filter((obj) => {
              return obj.winbox_id !== random_id;
            });
          },
          onmaximize: () => {
            setTimeout(() => {
              this.vsbOnResize(random_id);
            }, 300);
  
           
        },
        onminimize: () => {
  
        },
          onresize: (obj1, obj2) => {
           if ( obj1 >aktuelleBreiteDialog ){
            this.vsbOnResize(random_id);
           }
           aktuelleBreiteDialog  = obj1;
            return;
          },
        }
      );

//return winbox;
    }


  getDialogPopup(dialogtyp, dialog_parm, data, isReaktivieren:boolean, dialog_callback) {
    let random_id = "dialog-winbox_" + getRandomInt(1, 999999);
let aktuelleBreiteDialog: number = 0;
    console.log("TABS:");
    console.log(data.tabs);

    let farbe = this.getWinboxColor(
      data.tabs[0].geloeschte,
      data.hatZweiOderMehrTabs
    );
      let winbox = this.createNeuWinBox(data, random_id, farbe,aktuelleBreiteDialog);
 /*    let winbox = new WinBox(
      data.title, // +  " (" + this.translate.instant(data.aktion) + ") ",
      {
        x: "center",
        fullscreen: false,
        y: "center",
        width: this.calculateWinBoxWidth(data.tabs[0].anzahl_spalten),
        height: "80%",
        class: farbe + " no-full",

        onclose: () => {
          this.dialog_array = this.dialog_array.filter((obj) => {
            return obj.winbox_id !== random_id;
          });
        },
        onmaximize: () => {
          setTimeout(() => {
            this.vsbOnResize(random_id);
          }, 300);

         
      },
      onminimize: () => {

      },
        onresize: (obj1, obj2) => {
         if ( obj1 >aktuelleBreiteDialog ){
          this.vsbOnResize(random_id);
         }
         aktuelleBreiteDialog  = obj1;
          return;
        },
      }
    ); */

    this.dialog_array.push({
      winbox: winbox,
      winbox_id: random_id,
      title: data.title,
      beschreibung: data.beschreibung,
      keyAllFelderList: data.keyAllFelderList,
      hatZweiOderMehrTabs: data.hatZweiOderMehrTabs,
      key_display: data.key_display,
      aktion: data.aktion,
      isReaktivieren : isReaktivieren,
      tabs: data.tabs,
      dialog_callback: dialog_callback,
    });

    console.log(this.dialog_array);

    setTimeout(() => {
      winbox.mount(document.getElementById(random_id));
    }, 40);
  }
//aktuelleBreiteDialog:number=0;
vsbOnResize(random_id){

  let current_dialog = this.dialog_array.filter((obj) => {
    return obj.winbox_id == random_id;
  })[0];

  if ( current_dialog == null || current_dialog === undefined)
  {
    return;
  }

  for (let tab of current_dialog.tabs)
  {

    if (tab.hasOwnProperty("tabGrid"))
    {
    this.onresize(
      tab.tabGrid.api,
      tab.tabGrid.columnApi,
      tab.columnDefs
    );
    }
  }

}


  calculateWinBoxWidth(anzahl_spalten) {
    if (anzahl_spalten == 2) {
      return "85%";
    }

    if (anzahl_spalten == 3) {
      return "85%";
    }

    return "45%";
  }

  toggleFloatingFilter() {
    this.haupttabelleGrid.api.setFilterModel(null);

    this.haupttabelle_defaultColDef.floatingFilter =
      !this.haupttabelle_defaultColDef.floatingFilter;

    this.haupttabelle_columnDefs.forEach((colDef, index) => {
    colDef.floatingFilter = this.haupttabelle_defaultColDef.floatingFilter;
    });

    setTimeout(() => {
      this.haupttabelleGrid.api.setColumnDefs(this.haupttabelle_columnDefs);
      this.haupttabelleGrid.api.refreshHeader();
    }, 10);
  }

  //    in html   (contextmenu)="onRightClick($event, dialog, tab, feld, 'AENDERN')"
  onRightClick(event, dialog, tab, feld: any, aktion: string) {

    try {
      event.preventDefault();
    } catch (e) {}

    if (dialog != null) {
      dialog.dialog_callback = (newValue) => {
        if (newValue != null) {
          feld.value = newValue;
        }


        this.execute_f4_onChange(feld, tab);


        this.execute_f4_function_init(
          event.filterText,
          feld.felder,
          "list_f4",
          feld,
          tab
        );
      };
    }

    this.set_DialogExtern(
      dialog,
      aktion,
      tab.tabelle_id,
      tab.geloeschte,
      false,
      feld,
      JSON.stringify(tab.content)
    );
  }

  getStammdatenProgrammeList() {
    let params = new HttpParams();
    this.dataService
      .call("StammdatenBodyView", "getStammdatenProgrammeList", params)
      .subscribe((data) => {
        if (data != null) {
          for (let key in data) {
            if (data.hasOwnProperty(key)) {
              console.log(key, data[key]);
            }
          }

          this.ST_PROGRAMM_AA_IDX_NAM_KEY_TEX = data["programme"];
          // this.ST_PROGRAMM_AA_IDX_NAM_KEY_TEX = data["programme"];
          // for (let index = 0; index < this.ST_PROGRAMM_AA_IDX_NAM_KEY_TEX.length; index++) {
          //   let e = this.ST_PROGRAMM_AA_IDX_NAM_KEY_TEX[index];

          //   e.text =   this.translate.instant(e.text) +" ("+ this.translate.instant(e._text2)+")"

          // }


            let localA = data["programme"];

            localA.forEach((e, i, localA) => {
              e.group =
                this.translate.instant(e.group) +
                " (" +
                this.translate.instant(e._text2) +
                ")";

              this.ST_PROGRAMM_AA_IDX_NAM_KEY_TEX = localA;
            });

            // for (let e  in localA) {
            // //  let e = localA[index];

            // }
        }
      });
  }

  hauptabelle_sortChanged(event) {
    const sort_object = this.haupttabelleGrid.columnApi
      .getColumnState()
      .find((s) => s.sort != null);

    if (sort_object) {
      this.haupttabelle_sortObject = sort_object;
    } else {
      this.haupttabelle_sortObject = null;
    }

    this.set_HauptTabelle();
  }

  tabGrid_sortChanged(dialog: any, tab: any, tabGrid) {
    const sort_object = tabGrid.columnApi
      .getColumnState()
      .find((s) => s.sort != null);

    if (sort_object) {
      tab.sortObject = sort_object;
    } else {
      tab.sortObject = null;
    }

    this.setTabGridContent(dialog, tab, tab.geloeschte);
  }

  set_HauptTabelle_init() {
    this.haupttabelle_columnDefs = null;
    this.haupttabelle_sortObject = null;
   this. haupt_tabelle_aktion = "standard";
    this.haupttabelleGrid.api.setFilterModel(null);
    this.column_sql_filter = "";

    this.ST_PROGRAMM_A_IDX_NAM_KEY_TEX =
      this.ST_PROGRAMM_AA_IDX_NAM_KEY_TEX.filter(
        (data) => data.value == this.selectedProgramValue
      )[0];
     //miguel
    //this.ST_PROGRAMM_A_IDX_NAM_KEY_TEX.value="STOVKP";
    this.haupt_tabelle_aktion == "standard";
    this.set_HauptTabelle();
  }

  getProgsBerechtigungForUser(prg_id_nr) {
    let params = new HttpParams();
    params = params.append("prg", prg_id_nr);
    this.dataService
      .call("BerechtigungGlobalView", "berechtigung_get_value", params)
      .subscribe((data) => {
        if (data != null) {
          this.hauptTabs_berechtigung = data[4];
          this.hauptTabs_bearbeiten_berechtigung = data[21];

          //    console.log("Berechtigung" + this.hauptTabs_bearbeiten_berechtigung);

          // this.selectedTab = parseInt(this.hauptTabs_berechtigung.indexOf("1"));
          // $('[href="#tab-' + this.selectedTab + '"]').tab('show');
        }
      });
  }

  refreshHaupttabelle() {
    this.haupttabelle_selectedRow = null;

    this.haupttabelleGrid.api.deselectAll();

    this.set_HauptTabelle();
  }

  onExcelExport(only_selected) {
    if (this.ST_PROGRAMM_A_IDX_NAM_KEY_TEX == null) {
      this.alertService.addToast_Info("Wählen Sie bitte ein Programm aus!", "");
      this.spinnerService.hide();
      return;
    }

    var timeDate = formatDate(new Date(), "yyyy.MM.dd_hh.mm.ss", "de");

    console.log(this.haupttabelle_columnDefs);

    var params = {
      fileName:
        this.translate.instant("AUSWERTUNGEN") +
        "_" +
        this.ST_PROGRAMM_A_IDX_NAM_KEY_TEX.value +
        "_" +
        timeDate +
        ".xlsx",
      sheetName: this.ST_PROGRAMM_A_IDX_NAM_KEY_TEX.value,
      onlySelected: only_selected,
    };

    this.haupttabelleGrid.api.exportDataAsExcel(params);
  }

  onFilterTextBoxChanged() {
    var tmpObject = <HTMLInputElement>(
      document.getElementById("filter-text-box")
    );
    this.haupttabelleGrid.api.setQuickFilter(tmpObject.value);
  }

  onresize(gridApi, gridColumnApi, columnsDef) {
    // setTimeout(() => {
    //   gridApi.sizeColumnsToFit();
    // }, 12);
    // gridApi.sizeColumnsToFit();
    if (gridApi.getColumnDefs().length < 20) {
      setTimeout(() => {
        gridApi.sizeColumnsToFit();
      }, 12);
    }
  }

  checkInputField(event, feld)
  {
    if (feld.isToUpperCase)
    {
    feld.value= event.target.value.toUpperCase();
    }
  }


  aktionAufServer(dialog: any, tab: any, form: any, tabGrid: any) {
    tab.form_submitted = true;
    if (tab.aktion == "LOESCHEN") {
    } else {
      if (!(form && form.valid)) {
        this.alertService.addToast_Warning(
          "Warnung",
          this.translate.instant("Überprüfen Sie die Pflichtfelder")
        );
        return;
      }
    }

    this.spinnerService.show();

    let params = new HttpParams();
    params = params.append("aktion", tab.aktion);
    params = params.append("filter", "");
    params = params.append("name", tab.tabelle_id);

    params = params.append("json", JSON.stringify(tab.content));
    // if (this.haupt_tabelle_aktion == "loekz")
    //   params = params.append("geloeschte", "true");
    //else

    //alert(tab.geloeschte)
    params = params.append("geloeschte", tab.geloeschte);

    this.dataService
      .call("StammdatenBodyView", "crudAktionAufServer", params)
      .subscribe((data) => {
        // alert( JSON.stringify(data));
        this.refresh_button_disable = false;

        if (data != null) {
          if (dialog.dialog_callback != null) {
            dialog.dialog_callback(data.newValue);
          }

          if (data.error && data.error != "")
            this.alertService.addToast_Error("Fehler", data.error);

          if (tabGrid != null) {
            //tab.versucht =this.setTabGridContent;

            this.setTabGridContent(dialog, tab, tab.geloeschte);
          } else {
            //    this.refreshHaupttabelle();

            this.refreshHaupttabelle();
          }
             if (dialog.aktion=="AENDERN" || dialog.aktion=="NEU" || dialog.aktion=="LOESCHEN"|| dialog.aktion=="KOPIEREN"){
          if (dialog.winbox != null) {
            dialog.winbox.close();
          }

          this.dialog_array = this.dialog_array.filter((obj) => {
            return obj.winbox_id !== dialog.winbox_id;
          });
        }
          //alert(data.newValue)
          if (data.newValue) {

            if (tab.aktion!= "LOESCHEN"){

            this.alertService.addToast_Success(
              this.translate.instant("ERFOLGREICH"),
              this.translate.instant(
                "DATEN_WURDEN_GESPEICHERT") + ": "+
                  this.translate.instant("NEU") +
                  " " +
                  this.translate.instant(data.newFelder) +
                  ": '" +
                  data.newValue +
                  "'"
              
            );
              }else{

                this.alertService.addToast_Success(
                  this.translate.instant("ERFOLGREICH"),
                  this.translate.instant(
                    "DATEN_WURDEN_GELOECHT_ODER_REAKTIVERT")
                );


              }
            // alert(44)
            //               const filterInstance = this.haupttabelleGrid.getFilterInstance(data.newFelder);
            //                             alert(JSON.stringify(filterInstance));
            //               filterInstance.setModel({
            //                 filterType: 'text',
            //                 type: 'startsWith',
            //                 filter: '10',
            //             });
            //             this.haupttabelleGrid.onFilterChanged();
            //             alert(6)
            //global    this.global_contextmenudata.contextmenu;
            //  this.haupttabelleGrid.api.setRowData(data.rowdata);
            //     this.haupttabelleGrid.api.setFilterModel(filters);
          } else{

            if (tab.aktion== "LOESCHEN"){

              this.alertService.addToast_Success(
                this.translate.instant("ERFOLGREICH"),
                this.translate.instant(
                  "DATEN_WURDEN_GELOECHT_ODER_REAKTIVERT")
              );

          }else{


            this.alertService.addToast_Success(
              this.translate.instant("ERFOLGREICH"),
              this.translate.instant("DATEN_WURDEN_GESPEICHERT")
            );

          }



          }

          //       }

          //         else{
          // alert(44)
          //           this.alertService.addToast_Success(
          //             this.translate.instant("ERFOLGREICH"),
          //             this.translate.instant("DATEN_WURDEN_GESPEICHERT")
          //           );

          //         }
        }
      });
  }

/*   execute_f4_function_alt_deprecaded(
    event: any,
    felder: string,
    aktion: string,
    feld: any,
    tab: any
  ) {
    this.spinnerService.show();
    feld.data_list = [];
    let params = new HttpParams();
    params = params.append("aktion", aktion);
    params = params.append("name", tab.tabelle_id);

    params = params.append("json", JSON.stringify(tab.content));
    params = params.append("felder", felder);

    if (event.filterText)
      params = params.append("filtertext", event.filterText);

    const filtered = [];

    this.dataService
      .call("StammdatenBodyView", "executeAktionAufServerAll", params)
      .subscribe((data) => {
        // this.haupttabelleGrid.api.hideOverlay();
        this.refresh_button_disable = false;

        // alert(JSON.stringify(data.list))

        if (data != null) {
          if (data.hasOwnProperty("list")) {
            feld.data_list = data.list;

            let result = feld.data_list.filter((obj) => {
              return obj.value === feld.value;
            });



            if (result.length == 0) {
              let splitted_val = feld.value.toString().split("¦"); //toString() kann nummerich sein


              let text_val = feld.value;
              if (splitted_val.length > 2) {
                text_val =
                  "[" +
                  splitted_val[0] +
                  "-" +
                  splitted_val[1] +
                  "] " +
                  splitted_val[2];
              } else if (splitted_val.length > 1) {
                text_val = "[" + splitted_val[0] + "] " + splitted_val[1];
              }

              const newItem = { text: text_val, value: feld.value };

              if (text_val.length > 0) {
                feld.data_list.push(newItem);
              }
            }
          }
        }
      });
  } */

  get_ContextMenu(
    dialog: any,
    tab: any,
    aktion: string,
    tabelleName: string,
    geloeschParamAktionChange: boolean
  ) {
    let params = new HttpParams();
    params = params.append("aktion", aktion);
    params = params.append("name", tabelleName);
    //  params = params.append("geloeschte", geloeschte+"");

    let all_context_menu_aktionen_definition = {};

    this.dataService
      .call("StammdatenBodyView", "executeAktionAufServerAll", params)
      .subscribe((data) => {
        if (data != null) {
          if (aktion == "getAktionen") {
            if (data.list) all_context_menu_aktionen_definition = data.list[0];
            else all_context_menu_aktionen_definition = {};
          }
        }
        //alert(this.haupttabelle_istLoeKz =data.list[1].istLoeKz);
        if (tab == null) {
          if (data.list) {
            let properties = data.list[1];
          this.haupttabelle_istLoeKz = properties.istLoeKz;
      
          if (properties.berechtigung.length >= 5)
          this.properties_berechtigung =properties.berechtigung;
        //  alert(this.properties_berechtigung)
        }
          else this.haupttabelle_istLoeKz = false;
          this.haupttabelle_contextMenuItems = (params) => {
            return this.get_ContextMenuItems(
              dialog,
              params,
              null,
              this.ST_PROGRAMM_A_IDX_NAM_KEY_TEX.value,
              this.haupt_tabelle_aktion,
              all_context_menu_aktionen_definition,
              geloeschParamAktionChange
            );
          };
        } else {
          if (data.list){
            let properties = data.list[1];
           tab.istLoeKz = properties.istLoeKz;

           if (properties.berechtigung.length >= 5)
           tab.berechtigung =properties.berechtigung;
       


        }else tab.istLoeKz = false;

          tab.contextMenuItems = (params) => {
            return this.get_ContextMenuItems(
              dialog,
              params,
              tab,
              tab.tabelle_id,
              "",
              all_context_menu_aktionen_definition,
              geloeschParamAktionChange
            );
          };
        }
      });
  }
  miguel(param) {
alert("miguel" +param)
    console.log(param);
  }

  convertToFloat(feld)
  {
   //   feld.value = parseFloat(feld.value);

  }

  addFilterChangeEvent(tabelleGrid, dialog, tab) {
    setTimeout(() => {
      tabelleGrid.api.eventService.addEventListener(
        "filterChanged",
        (e) => {
          let sql_where_filter = "";
          let filterText = "";

          var filters = tabelleGrid.api.getFilterModel();
          this.filter_save = tabelleGrid.api.getFilterModel();

          Object.keys(filters).forEach((key) => {
            //  key = key.split("_")[0];

            let filter = filters[key];
            filterText = filter["filter"];

            if (filter["filterType"] == "text") {
              filterText = filter["filter"]
                .replace(/'/g, "&quote")
                .replace("DELETE", "")
                .replace("UPDATE", "")
                .replace("INSERT", "")
                .replace("FROM", "")
                .replace("DROP", "")
                .replace("FROM", "")
                .replace("ALTER", "")
                .replace(",", "   ")
                .replace("/", "   ");

              switch (filter["type"]) {
                case "contains": {
                  sql_where_filter +=
                    " AND " +
                    "UPPER(" +
                    key +
                    ")" +
                    " LIKE '%" +
                    this.globalService.removeCharacters(
                      filterText.toUpperCase(),
                      30 // sicherheitsgründe
                    ) +
                    "%' ";

                  break;
                }
                case "notContains": {
                  sql_where_filter +=
                    " AND " +
                    "UPPER(" +
                    key +
                    ")" +
                    " NOT LIKE '%" +
                    this.globalService.removeCharacters(
                      filterText.toUpperCase(),
                      17
                    ) +
                    "%' ";

                  break;
                }
                case "equals": {
                  sql_where_filter +=
                    " AND " +
                    "UPPER(" +
                    key +
                    ")" +
                    " = '" +
                    this.globalService.removeCharacters(
                      filterText.toUpperCase(),
                      30
                    ) +
                    "' ";

                  break;
                }
                case "notEqual": {
                  sql_where_filter +=
                    " AND " +
                    "UPPER(" +
                    key +
                    ")" +
                    " <> '" +
                    this.globalService.removeCharacters(
                      filterText.toUpperCase(),
                      30
                    ) +
                    "' ";

                  break;
                }
                case "startsWith": {
                  sql_where_filter +=
                    " AND " +
                    "UPPER(" +
                    key +
                    ")" +
                    " LIKE '%" +
                    this.globalService.removeCharacters(
                      filterText.toUpperCase(),
                      30
                    ) +
                    "' ";
                  break;
                }
                case "endsWith": {
                  sql_where_filter +=
                    " AND " +
                    "UPPER(" +
                    key +
                    ")" +
                    " LIKE '%" +
                    this.globalService.removeCharacters(
                      filterText.toUpperCase(),
                      30
                    ) +
                    "' ";
                }
                default: {
                  console.log("XXXX");
                }
              }
            }
            if (filter["filterType"] == "number") {
              switch (filter["type"]) {
                case "equals": {
                  sql_where_filter += " AND " + key + " = " + filterText + " ";
                  break;
                }
                case "notEquals": {
                  sql_where_filter += " AND " + key + " <> " + filterText + " ";
                  break;
                }
                case "lessThan": {
                  sql_where_filter += " AND " + key + " < " + filterText + " ";
                  break;
                }

                case "lessThanOrEqual": {
                  sql_where_filter += " AND " + key + " <= " + filterText + " ";
                  break;
                }

                case "greaterThan": {
                  sql_where_filter += " AND " + key + " > " + filterText + " ";
                  break;
                }

                case "greaterThanOrEqual": {
                  sql_where_filter += " AND " + key + " >= " + filterText + " ";
                  break;
                }
                case "inRange": {
                  sql_where_filter +=
                    " AND (" +
                    key +
                    " >= " +
                    filterText +
                    " AND " +
                    key +
                    " <= " +
                    filter["filterTo"] +
                    ") ";
                  break;
                }

                default: {
                  console.log("XXXX");
                }
              }
            }

            if (filter["filterType"] == "date") {
              switch (filter["type"]) {
                case "equals": {
                  sql_where_filter +=
                    " AND " +
                    key +
                    " = '" +
                    moment(filter["dateFrom"]).format("DD.MM.YYYY") +
                    "' ";
                  break;
                }
                case "notEquals": {
                  sql_where_filter +=
                    " AND " +
                    key +
                    " <> '" +
                    moment(filter["dateFrom"]).format("DD.MM.YYYY") +
                    "' ";
                  break;
                }
                case "lessThan": {
                  sql_where_filter +=
                    " AND " +
                    key +
                    " < '" +
                    moment(filter["dateFrom"]).format("DD.MM.YYYY") +
                    "' ";
                  break;
                }

                case "greaterThan": {
                  sql_where_filter +=
                    " AND " +
                    key +
                    " > '" +
                    moment(filter["dateFrom"]).format("DD.MM.YYYY") +
                    "' ";
                  break;
                }
                case "inRange": {
                  sql_where_filter +=
                    " AND (" +
                    key +
                    " >= '" +
                    moment(filter["dateFrom"]).format("DD.MM.YYYY") +
                    "' AND " +
                    key +
                    " <= '" +
                    moment(filter["dateTo"]).format("DD.MM.YYYY") +
                    "') ";
                  break;
                }

                default: {
                  console.log("XXXX");
                }
              }
            }
          });

          tabelleGrid.api.showLoadingOverlay();

          if (tab != null) {
            tab.column_sql_filter = sql_where_filter;
            this.setTabGridContent(dialog, tab, tab.geloeschte);
          } else {
            this.refresh_button_disable = true;

            this.column_sql_filter = sql_where_filter;
            this.refreshHaupttabelle();
          }

          return;
        },
        1000
      );
    });
  }

  analyzeDetails(details) {
    //alert("xxxxxxxxxx");
    console.log(details);
  }

  getSpalte(tab, aktive_spalte) {
    if (tab.content == null) return [];

    return tab.content.filter((obj) => {
      return obj.gruppen_spalte === aktive_spalte;
    });
  }

  getSpalteClass(spalten_anzahl) {
    if (spalten_anzahl == 1) {
      // alert(spalten_anzahl);
      return "mbsc-col-md-12 mbsc-col-12";
    }

    if (spalten_anzahl == 2) {
      //  alert(spalten_anzahl);
      return "mbsc-col-md-6 mbsc-col-12";
    }

    if (spalten_anzahl == 3) {
      //    alert(spalten_anzahl);
      return "mbsc-col-md-4 mbsc-col-12";
    }

    return "mbsc-col-md-6 mbsc-col-12";
  }

  selectMarkupReady(reference: any, event, feld: any, dialog: any, tab: any) {
    //alert(feld.data_list_exist)
    if (feld.data_list_exist == "F4HINZ" || feld.data_list_exist == "F4_MULT_SELECT") {
      return;
    }

    if (feld.data_list_exist == "F4_NEU") {
      const inputCont = event.target.querySelector(".mbsc-sel-filter-cont");
      // const input = event.target.querySelector("input");
      // inputCont.style.width = "200px";

      console.log(tab);
    
   

      let textNode = document.createElement("span");
      textNode.style.width = "1px";
      inputCont.append(textNode);

      const btn = document.createElement("button");
      btn.textContent = "Neu";
      //   btn.classList.add("mbsc-btn", "add-btn");

      btn.classList.add("btn", "btn-sm", "btn-secondary");

      inputCont.append(btn);
      this.addBtn = btn;

      btn.onclick = () => {
        if (reference != null && reference.hasOwnProperty("instance")) {
          reference.instance.hide();
        }

        this.onRightClick(event, dialog, tab, feld, "NEU");
      };

if ( feld.felder != "ORT_EXTRA"){

  this.createButton(inputCont, "AENDERN", this.translate.instant("AENDERN"),  reference, event, feld, dialog, tab);
  this.createButton(inputCont, "KOPIEREN", this.translate.instant("KOPIEREN"),  reference, event, feld, dialog, tab);
/*       textNode = document.createElement("span");
      textNode.style.width = "1px";
      inputCont.append(textNode);
       const btn2 = document.createElement("button");
       btn2.textContent = this.translate.instant("AENDERN");
       btn2.classList.add("btn", "btn-sm", "btn-secondary");

       inputCont.append(btn2);
       this.addBtn2 = btn2;

       btn2.onclick = () => {
         if (reference != null && reference.hasOwnProperty("instance")) {
           reference.instance.hide();
         }

         this.onRightClick(event, dialog, tab, feld, "AENDERN");
       }; */

      } else{

        this.createButton(inputCont, "AENDERN",  this.translate.instant("AENDERN"),  reference, event, feld, dialog, tab);
        this.createButton(inputCont, "KOPIEREN",  this.translate.instant("KOPIEREN"), reference, event, feld, dialog, tab);
      
       let mapbutton = this.createButton(inputCont, "MAP", this.translate.instant("KARTE")+ " "+this.translate.instant("ANZEIGEN").toLowerCase() ,  reference, event, feld, dialog, tab);


/*        mapbutton.addEventListener("contextmenu", function(event) {

        alert(44)
        console.log("Right-click detected on the button!");
        event.preventDefault();
      }); */
       
/*         textNode = document.createElement("span");
        textNode.style.width = "1px";
        inputCont.append(textNode);
         const btn2 = document.createElement("button");
         btn2.textContent = this.translate.instant("MAP");
         btn2.classList.add("btn", "btn-sm", "btn-secondary");
  
         inputCont.append(btn2);
         this.addBtn2 = btn2;
  
         btn2.onclick = () => {
           if (reference != null && reference.hasOwnProperty("instance")) {
             reference.instance.hide();
           }
            alert(44)
           this.onRightClick(event, dialog, tab, feld, "MAP");
         }; */


      }

    

/*        textNode = document.createElement("span");
       textNode.style.width = "1px";
       inputCont.append(textNode);
        const btn3 = document.createElement("button");
        btn3.textContent = this.translate.instant("KOPIEREN");
        btn3.classList.add("btn", "btn-sm", "btn-secondary");

        inputCont.append(btn3);
        this.addBtn2 = btn3;

        btn3.onclick = () => {
          if (reference != null && reference.hasOwnProperty("instance")) {
            reference.instance.hide();
          }

          this.onRightClick(event, dialog, tab, feld, "KOPIEREN");
        }; */

    } else {
      alert("ich sollte nicht kommen 567 :-( " +feld.data_list_exist);
    }
    return;
  }


  rechteClickInput(event, feld){
    let name = feld.felder;

    name= name.toUpperCase();
    
    if (!name.endsWith("ORT")) {
      return;
    }
        event.preventDefault();
       this. setWinBoxMap(feld);
      }

  rechteClickSelect(event, feld){


    if ( feld.felder != "ORT_EXTRA"){

      return;
    }
    event.preventDefault();
   this. setWinBoxMap(feld);
  }

  setWinBoxMap( feld){

 
  
    let adresse = feld.value;
 
          adresse =        adresse.replace("¦", ",").replace("¦", ",");
let dialog_callback = function(){  alert(34243)}; 


          let tabs = [];
          tabs.push({'geloeschte':false});
         let data ={ 
      
          title: "Ort: "+adresse,
          beschreibung: "beschreibung",
          keyAllFelderList: [],
          hatZweiOderMehrTabs: false,
          key_display: true,
          aktion: "aktion",
          tabs: tabs,
          dialog_callback: dialog_callback
        }

     
  //      this.loadMap();
   //  this.   getDialogPopup(null, null, data, false, dialog_callback);


    let random_id = "dialog-winbox_" + getRandomInt(1, 999999);
let aktuelleBreiteDialog: number = 800;


    let farbe = this.getWinboxColor(
      data.tabs[0].geloeschte,
      data.hatZweiOderMehrTabs
    );

    var div = document.createElement('div');
    div. className  = "mapClass";
    div.id = random_id;
     document.body.appendChild(div);

    this.setMap(random_id, adresse);
    let winbox = this.createNeuWinBox(data, random_id, farbe,aktuelleBreiteDialog);

    winbox.onclose= () => {
      this.dialog_array = this.dialog_array.filter((obj) => {
        return obj.winbox_id !== random_id;
      });
      document.getElementById(random_id).remove();
    },
     
      setTimeout(() => {
        winbox.mount(document.getElementById(random_id));

       
      }, 40);
  }

  createButton(inputCont, aktion_string:string, textContent:string, reference: any, event, feld: any, dialog: any, tab: any){


   let   textNode = document.createElement("span");
      textNode.style.width = "1px";
      inputCont.append(textNode);
       const btn2 = document.createElement("button");
       btn2.textContent = textContent; ;
       btn2.classList.add("btn", "btn-sm", "btn-secondary");

       inputCont.append(btn2);
       this.addBtn2 = btn2;

       btn2.onclick = () => {
         if (reference != null && reference.hasOwnProperty("instance")) {
           reference.instance.hide();
         }
         if (aktion_string == "MAP"){

          this. setWinBoxMap(feld);
   /*        let adresse = feld.value;
 
          adresse =        adresse.replace("¦", ",").replace("¦", ",");
let dialog_callback = function(){  alert(34243)}; 


          let tabs = [];
          tabs.push({'geloeschte':false});
         let data ={ 
      
          title: "Ort: "+adresse,
          beschreibung: "beschreibung",
          keyAllFelderList: [],
          hatZweiOderMehrTabs: false,
          key_display: true,
          aktion: "aktion",
          tabs: tabs,
          dialog_callback: dialog_callback
        }

     
  //      this.loadMap();
   //  this.   getDialogPopup(null, null, data, false, dialog_callback);


    let random_id = "dialog-winbox_" + getRandomInt(1, 999999);
let aktuelleBreiteDialog: number = 800;


    let farbe = this.getWinboxColor(
      data.tabs[0].geloeschte,
      data.hatZweiOderMehrTabs
    );

    var div = document.createElement('div');
    div. className  = "mapClass";
    div.id = random_id;
     document.body.appendChild(div);

    this.setMap(random_id, adresse);
    let winbox = this.createNeuWinBox(data, random_id, farbe,aktuelleBreiteDialog);

    winbox.onclose= () => {
      this.dialog_array = this.dialog_array.filter((obj) => {
        return obj.winbox_id !== random_id;
      });
      document.getElementById(random_id).remove();
    },
     
      setTimeout(() => {
        winbox.mount(document.getElementById(random_id));

       
      }, 40);
 */



         }else{

         this.onRightClick(event, dialog, tab, feld, aktion_string);
        }};

      
return btn2;
  }




  toDateTime(ref: any, tab: any) {
    this.feld_init(ref);

    console.log(JSON.stringify(ref));

    if (ref.neuValueTS == null) {
      if (ref.value == null) return;

      let ref_value = ref.value;
      if (ref_value == "") return;

      try {
        if (ref_value.charAt(4) == "-") {
          if (ref_value.length == 10) {
            ref_value =
              ref_value.substring(8, 10) +
              "." +
              ref_value.substring(5, 7) +
              "." +
              ref_value.substring(0, 4);
            ref.value = ref_value;
            // alert(ref_value);
          }
        }
        let value;
        // alert(ref.all_ref)
        let sucheTimePaar = this.sucheTimePaar(ref, tab.content);

        if (sucheTimePaar == null) value = "00:00:00";
        else value = sucheTimePaar.value;

        let date_time_string = ref_value + value;

        if ("01.01.000100:00:00" != date_time_string)
        {
        ref.neuValueTS = moment(ref_value + value, "DD.MM.YYYYhh:mm:ss");
        }

      } catch (e) {
        //  alert(4);
        alert("ref:33 " + e.message);
      }
    }
  }

  setDateTime(ref: any, tab: any) {
    try {
      let datumOriginal = moment(ref.neuValueTS);

      let datum = datumOriginal.format("DD.MM.YYYY");

      ref.value = datum;

      let zeit = datumOriginal.format("hh:mm:ss");

      let time_ref = this.sucheTimePaar(ref, tab.content);
      if (time_ref == null) return;
      time_ref.value = zeit;
    } catch (e) {
      alert("ref 532 " + e.toString());
    }
  }

  sucheTimePaar(ref_original: any, json: any) {
    if (ref_original.all_ref == "") return null;

    let Suche = ref_original.all_ref;
    let ref = this.sucheFelderRef(Suche, json);
    if (ref) return ref;
    return null;
  }

  sucheFelderRef(felder_name: string, json: any) {
    if (felder_name == "") return null;

    // if ("KDNGUEAB" == felder_name)
    // alert(JSON.stringify(json) )

    for (let i = 0; i < json.length; i++) {
      if (json[i].felder) {
        for (let u = 0; u < json[i].felder.length; u++) {
          let ref = json[i].felder[u];

          if (ref)
            if (ref.felder == felder_name) {
              return ref;
            }
        }
      }
    }
    return null;
  }

  setInfo(dialog) {

 
    if (dialog.tabs[0].aktion == "NEU")
     return "";
    let key_display = dialog.key_display;
    if (key_display.length == 0) return "";
//alert(key_display)
    if (dialog.titleValue) return dialog.titleValue;

    let json = dialog.tabs[0].content;
    let ref = this.sucheFelderRef(key_display, json);
    if (ref == null) return "";
    if (ref.hasOwnProperty("data_list")) {
      if (ref.data_list.length > 0) {
        let list = ref.data_list.filter((obj) => {
          return obj.value == ref.value;
        });
        if (list.length == 0) {
          dialog.titleValue = ref.value;
          //alert(ref.value);
          return ref.value;
        }
        let list_text = list[0].text;
        if (list_text.length > 40) {
          let text = list_text.substring(0, 36) + "... ";
          dialog.titleValue = text;
         // alert(3);
         // alert(text);
          return text;
        }
        dialog.titleValue = list_text;
       // alert(455555);
       // alert(list_text);
        return list_text;
      }
    }

    let callback = (data) => {
/*       if (data == null || data == 'null' || data.list == 'null')
      return ""; */
   // alert(JSON.stringify(data));
   try{
      let list = data.list;
      if (list.length == 0) {
      } else {
        if (list[0].text.length > 40)
          dialog.titleValue = list[0].text.substring(0, 40) + "... ";
        else dialog.titleValue = list[0].text;
      }
    }catch(e){

      //ignored
      return "";
    }
    };

    dialog.titleValue = ref.value;
    if (dialog.titleValue == "") return dialog.titleValue;


     // dialog.titleValue;

    this.executeAktionAufServerAllFunc(
      dialog.tabs[0].tabelle_id,
      "all",
      "getTitleValue",
      ref.value,
      key_display,
      "",
      callback
    );
    return dialog.titleValue;
  }

  feld_init(feld: any) {
    if (feld.key && feld.value_previous == null) {
      feld.value_previous = feld.value;
    }
  }


  feld_number_init(dialog: any, feld: any) {
  feld.required = true;

    if (dialog.aktion == 'NEU' && feld.required && feld.value == '0')
    {
      feld.value = "";
    }

    this.feld_init(feld);
  }


  getValue(ref_original: string, json: any) {
    if (ref_original == "") return null;
   // alert(JSON.stringify(ref_original));
    let ref = this.sucheFelderRef(ref_original, json);

 //   alert(JSON.stringify(ref));
    if (ref == null) return null;
    return ref.value;
  }


  bodyScrollEnd_(event)
  {
    if (event.direction != "vertical")
    return;
var api = event.api;
var displayedRowCount =api.getDisplayedRowCount();
if (displayedRowCount < 10000)
return;
    var bottom_px = api.getVerticalPixelRange().bottom;
    var grid_height = api.getDisplayedRowCount() * api.getSizesForCurrentTheme().rowHeight;

    if(bottom_px == grid_height)
    {
      this.alertService.addToast_Warning_timeout("Bitte verwenden Sie die Spaltenfilter oder die Sortierung, es gibt noch viele weitere Ergebnisse für diese Tabelle", "Um genauere Ergebnisse zu erhalten, verwenden Sie bitte die Filter.", 15000);
    }
  }



  execute_f4_function(
    event: any,
    felder: string,
    aktion: string,
    feld: any,
    tab: any
  ) {

    if (feld.value == null) 
    {
    if (feld.typ == "I" || feld.typ == "O") {
      feld.value = 0;
    } else if (feld.typ == "D") {
    } else if (feld.typ == "T") {
    } else {
      feld.value = '';
    }
   }

    let params = new HttpParams();
    params = params.append("aktion", aktion);
    params = params.append("name", tab.tabelle_id);
 
    params = params.append("json", JSON.stringify(tab.content));
    params = params.append("felder", felder);
 
    if (event.filterText)
      params = params.append("filtertext", event.filterText);
 
    this.dataService
      .call("StammdatenBodyView", "executeAktionAufServerAll", params)
      .subscribe((data) => {
       
       let prev_datalist = feld.data_list;
 
        if (data != null) {
          if (data.hasOwnProperty("list")) {
 
            let found_list = data.list.filter((obj) => {
              return obj.value == feld.value;
            });
 
            if (feld.value != null && feld.value.toString().trim().length > 0 && found_list.length == 0) {
             
              let found_prev_list = prev_datalist.filter((prev_obj) => {
                return prev_obj.value == feld.value;
              });
 
              if (found_prev_list.length > 0)
              {
              data.list.push(found_prev_list[0]);              
              } else {
                let splitted_val = feld.value.toString().split("¦"); //toString() kann nummerich sein
 
                let text_val = feld.value;
                if (splitted_val.length > 2) {
                  text_val =
                    "[" +
                    splitted_val[0] +
                    "-" +
                    splitted_val[1] +
                    "] " +
                    splitted_val[2];
                } else if (splitted_val.length > 1) {
                  text_val = "[" + splitted_val[0] + "] " + splitted_val[1];
                } else {
                  text_val = splitted_val[0];
                }
 
                const newItem = { text: text_val, value: feld.value };

                if (text_val != null && text_val.toString().trim().length > 0) {
                  data.list.push(newItem);
                }
              }
            }
          }
 
          feld.data_list = data.list;
         
        }
      });
  }



  // Función para obtener las coordenadas de una dirección
 getCoordenadas(direccion) {
  // URL de la API
  const url = `https://geocoding.de/api/?q=Calle Mayor, 1, Madrid, España`;

//alert(url)
  fetch(url)
    .then(response => response.json())
    .then(data => {
    alert(data)
      // Procesar la respuesta
      if (data.status === "OK") {
        const coordenadas = data.results[0].geometry.location;
        console.log(`Latitud: ${coordenadas.lat}`);
        console.log(`Longitud: ${coordenadas.lng}`);
      } else {
        console.log(`Error: ${data.status}`);
      }
    });
}


  execute_f4_function_init(
    filterText: string,
    felder: string,
    aktion: string,
    feld: any,
    tab: any
  ) {


    


    if (!(feld.data_list_exist == "F4HINZ" || feld.data_list_exist == "F4_NEU" ||feld.data_list_exist == "F4_MULT_SELECT")) {
      return;
    }
 let feld_value = feld.value;
/*  if (tab.aktion == "NEU"){   FÜR DIE SUB-TABELLE WAR ES EIN pROBLEM:
     if (feld.value == "" ){

       
    return;
 } 
  }*/

 if (tab.aktion == "NEU") {

  /*   if (feld.felder=='HAEADRNR')
      alert(feld_value) */

  if (feld_value == "" ) {
    //feld.length == '1' && 
    let typ = feld.typ;
    if ((!feld.felder.endsWith("KZ")) && (typ == 'I' || typ == 'O' || typ == 'F')) {
      feld.value = "";
      //alert(feld.felder)
    }
    return; 
  }
}
 
    let params = new HttpParams();
    params = params.append("aktion", aktion);
    params = params.append("name", tab.tabelle_id);
    params = params.append("felder", felder);
    params = params.append("value_key", feld_value);
    params = params.append("json", JSON.stringify(tab.content));
 
    if (filterText) params = params.append("filtertext", filterText);
 
    this.dataService
      .call("StammdatenBodyView", "executeAktionAufServerAll", params)
      .subscribe((data) => {
        if (data != null) {
          feld.data_list = data.list;
 //alert(JSON.stringify(data.list));
          if (feld.data_list.length == 0) {
            if (feld_value != null && feld_value.toString().trim() != ""){
             // alert(feld_value);
              const newItem = { text: "["+feld_value+"] "+ feld_value, value: feld_value };
            feld.data_list.push(newItem);
          }}
        }
      });
 
    this.feld_init(feld);
  }
 








  execute_f4_function_init_alte_deprecaded(
    filterText: string,
    felder: string,
    aktion: string,
    feld: any,
    tab: any
  ) {
//alert(tab.aktion);
    if (tab.aktion == "NEU"){
      if (feld.value=="" || feld.value==0)
    return;
  }

    //  let test = feld.data_list;
    // alert(JSON.stringify(feld));
    // event.inst.setVal(feld.value);

   // feld.data_list = [];
    this.spinnerService.show();
    let params = new HttpParams();
    params = params.append("aktion", aktion);

    //    params = params.append("name", this.ST_PROGRAMM_A_IDX_NAM_KEY_TEX.value);
    params = params.append("name", tab.tabelle_id);
    params = params.append("felder", felder);
    params = params.append("value_key", feld.value);
    params = params.append("json", JSON.stringify(tab.content));

    if (filterText) params = params.append("filtertext", filterText);

    const filtered = [];
    this.dataService
      .call("StammdatenBodyView", "executeAktionAufServerAll", params)
      .subscribe((data) => {
       // alert(data)
        this.refresh_button_disable = false;
        if (data != null) {
          feld.data_list = data.list;

          if (feld.data_list.length == 0) {
            const newItem = { text: feld.value, value: feld.value };
            feld.data_list.push(newItem);
          }
        }
      });

    this.feld_init(feld);
  }

  getHaupttabelleAktiveSelektion(haupt_tabelle_aktion: string, tab) {
    //   console.log(haupt_tabelle_aktion);
    //   if (tab)
    //   console.log(tab.geloeschte)
    // else
    // console.log("tab ist null")
    if (haupt_tabelle_aktion == "standard") {
      return this.translate.instant("AKTIVE_EINTRAEGE");
    }

    if (haupt_tabelle_aktion == "loekz") {
      return this.translate.instant("GELOESCHTE_EINTRAEGE");
    }

    // if (this.haupt_tabelle_aktion == 'gesperrten') {
    //   return this.translate.instant("GESPERRTEN_FZG");
    // }

    return this.translate.instant("ALLE");
  }

  changeView(haupt_tabelle_aktion: string) {
    this.haupt_tabelle_aktion = haupt_tabelle_aktion;
    this.haupttabelle_selectedRow = null;
    //  this.selectedFahrzeuge = [];
    //  this.currentFahrzeug = null;
    this.spinnerService.show();
    this.set_HauptTabelle();
  }

  ladeTabContent(dialog, tab) {
    if (tab.type == "tabelle") {
      return;
    }

    if (tab.content != undefined && tab.content.length > 0) {
      //  alert("test: "+ tab.content.length);
      return;
    }

    //   alert("set_Dialog "+tabelle_id );
    let params = new HttpParams();

    let keyAllFelderList_local_A = dialog.keyAllFelderList;
    if (keyAllFelderList_local_A) {
      this.keyAllFelderList_local_A = keyAllFelderList_local_A;
      let newObj = {};

      this.keyAllFelderList_local_A = keyAllFelderList_local_A;
      for (let index = 0; index < keyAllFelderList_local_A.length; index++) {
        const element = keyAllFelderList_local_A[index];
        newObj[element] = this.getValue(element, dialog.tabs[0].content);
      }

      params = params.append("externe_params", JSON.stringify(newObj));
    }

    params = params.append("dialogtyp", tab.aktion);
    params = params.append("tabelle_id", tab.tabelle_id);
    params = params.append("geloeschte", tab.geloeschte + "");
    params = params.append("param", null);

    this.dataService
      .call("StammdatenBodyView", "getTabContent", params)
      .subscribe((data) => {
        // this.haupttabelleGrid.api.hideOverlay();

        if (data != null) {
          console.log("getTabContent");
          console.log(data);
          tab.content = data;
          // dialog.tabs = data;
        }
      });
  }

  getAktionIcons(key, isReaktivieren: boolean) {
    if (key == "ANZEIGEN") {
      return "<i class='fa fa-eye' aria-hidden='true'></i>";
    }

    if (key == "AENDERN") {
      return "<i class='fa fa-wrench' aria-hidden='true'></i>";
    }

    if (key == "NEU") {
      return "<i class='fa fa-plus' aria-hidden='true'></i>";
    }
    if (isReaktivieren) {
      return "<i class='fa fa-repeat' aria-hidden='true'></i>";
    }
    if (key == "LOESCHEN") {
      return "<i class='fa fa-times' aria-hidden='true'></i>";
    }

    if (key == "KOPIEREN") {
      return "<i class='fa fa-plus' aria-hidden='true'></i>";
    }

    if (key == "ANZEIGEN") {
      return "<i class='fa fa-eye' aria-hidden='true'></i>";
    }

    return "<i class='fa fa-eye' aria-hidden='true'></i>";
  }

  selectedRows = [];
  haupttabelle_onSelectionChanged(haupttabelleGrid) {
    this.selectedRows = haupttabelleGrid.api.getSelectedRows();
  }

  onClearSelect(reference, feld, tab) {
    if (reference == null || reference == undefined)
    {
      this.alertService.addToast_Error(this.translate.instant("FEHLER"), this.translate.instant("LOESCHEN_NICHT_MOEGLICH"));
      return;
    }

    feld.value = "";
    feld.data_list = [];

    //reference.instance.setVal("");
    //reference.instance.refresh();
    reference.instance.hide();

   this.checkFelderPlausi(feld,tab, "LOESCHEN");

 // alert(4)
  }
  getErrorMessage(field: any, form: any) {
    const formCtrl = form.control;
 //   let message = "";
    if (formCtrl) {
      const ctrl = formCtrl.get(field.felder);
      if (ctrl && ctrl.errors) {
        for (const err in ctrl.errors) {
          if (ctrl.errors[err]) {
            if (field.typ == 'S')
            return this.translate.instant(field.felder) + " ist erforderlich!";
            else if (field.typ == 'I' || field.typ == 'O' || field.typ == 'F'){

              //  console.log("value: " +field.value);
                if (field.value == "")
                  return " Feld darf nicht leer sein.";
                 else
            return this.translate.instant(field.felder) + ": Feld darf nicht leer sein oder Maximal ( "+field.length+" ) Ziffern erlaubt!";
           } else
          return this.translate.instant(field.felder) + " ist erforderlich!";
          }
        }
      }
      return "";
    }
  }

  getNummberMax(maxlenght){
    let neuNummber = "";
    for (let index = 0; index < maxlenght; index++) {
      neuNummber += "9";
    }
    return neuNummber;
  }


  execute_f4_onChange(feld, tab) {
    const all_ref = feld.all_ref;
    if (all_ref == ""  || all_ref.startsWith("FRONTEND") ) 
    return;


    let all_ref_A = all_ref.split(";");



    //    alert(4)
    let callback = (data) => {
    //  alert(data)
      if (data.list && data.list.length > 0) {
        let struktur = data.list[0];

        for (const key in struktur) {
          //alert(key)
          let ref = this.sucheFelderRef(key, tab.content);
          //  alert(JSON.stringify(ref))
          if (ref) {
            //  alert(333)
        //     alert(struktur[key])
            ref.value = struktur[key];

            this.execute_f4_function_init(
              ref.value,
              ref.felder,
              "list_f4",
              ref,
              tab
            );
          }
        }
      }
    };

    let ref1, ref2;
    if (all_ref_A.length > 1) {
      ref1 = [all_ref_A[0]];
      ref2 = [all_ref_A[1]];
    } else {
      ref1 = all_ref;
      ref2 = ref1;
    }

if(ref1 == "true")
{
  // Hier sollte die tabelle Name sein.
//alert("zu loeschen 45")
  return;
}


let feldname_sicher;
if (feld)
feldname_sicher = feld.value;

    this.executeAktionAufServerAllFunc(
      ref1,
      "all",
      "getAlleFelder",
      feldname_sicher,
      ref2,
      JSON.stringify(tab.content),
      callback
    );
  }

  setDialogSimple(dialog: any, tab: any, dialog_callback_OderNull: any) {
    if (dialog_callback_OderNull == "CODE: SET_BITTE_MEIN_CALLBACK") {
      dialog_callback_OderNull = () => {
        this.setTabGridContent(dialog, tab, tab.geloeschte);
      };
    }
//alert(tab.tabelle_id)
    this.set_Dialog(
      "NEU",
      "",
      tab.tabelle_id,
      false,
      false,
      dialog,
      dialog_callback_OderNull
    );
    return null;
  }

  executeAktionAufServerAllFunc(
    tabelleName: string,
    aktion: string,
    felder: string,
    value_key: string,
    filtertext: string,
    json: string,
    callback
  ) {
    let params = new HttpParams();
    params = params.append("aktion", aktion);
    params = params.append("name", tabelleName);
    params = params.append("value_key", value_key);
    params = params.append("filtertext", filtertext);
    params = params.append("felder", felder);
    params = params.append("json", json);

    let all_context_menu_aktionen_definition = {};

    this.dataService
      .call("StammdatenBodyView", "executeAktionAufServerAll", params)
      .subscribe((data) => {
        if (data != null) {
          if (callback) {
            callback(data);
          }
        }
      });
  }





   setMap(id_, direccion) {
    const url = `https://nominatim.openstreetmap.org/search?q=${direccion}&format=json`;
  
    fetch(url)
      .then(response => response.json())
      .then(data => {
        // Procesar la respuesta
        if (data.length > 0) {
          const lugar = data[0];
          console.log(`Nombre: ${lugar.display_name}`);
          console.log(`Latitud: ${lugar.lat}`);
          console.log(`Longitud: ${lugar.lon}`);

        let lat =  lugar.lat
        let lon =  lugar.lon
        let coord = [ lat , lon];

          let map = L.map(id_, {
            center: coord,
            zoom: 13
          });

          var google =L.tileLayer('http://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', {
            attribution: 'Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 20,
            subdomains:['mt0','mt1','mt2','mt3']
        });
      
        var base =  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          });

          var osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap'
        }).addTo(map);
        

        




/*   // Free satellite imagery layer from Public Map Tiles
  var worldImagery = L.tileLayer('https://{s}.publicmaptiles.com/sat/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://publicmaptiles.com">Public Map Tiles</a>'
  }); */


      
      var overlayMaps = {

      };

      var baseMaps = {


      };
      var layerControl = L.control.layers(baseMaps, overlayMaps).addTo(map);


/*     var crownHill = L.marker([39.75, -105.09]).bindPopup('This is Crown Hill Park.'),
    rubyHill = L.marker([39.68, -105.00]).bindPopup('This is Ruby Hill Park.');
    
var parks = L.layerGroup([crownHill, rubyHill]); */
var openTopoMap = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: 'Map data: © OpenStreetMap contributors, SRTM | Map style: © OpenTopoMap (CC-BY-SA)'
});



layerControl.addBaseLayer(openTopoMap, "TopoMap");
//layerControl.addBaseLayer(worldImagery, "worldImagery");
layerControl.addBaseLayer(google, "Satelit");
layerControl.addBaseLayer(osm, "OpenStreetMap");
//layerControl.addOverlay(parks, "Parks");
          var marker = L.marker(coord).addTo(map);


        } else {
          console.log("map not found");
        }
      });
  }
  

  



}
 
function euCellRenderer(params) {
  if (params.value !== undefined) {
    if (params.value == "0001-01-01") {
      return "-";
    }
    return moment(params.value).format("DD.MM.YYYY");
  }
}

function euDateFormatter(params) {
  return (
    params.value.substring(8, 10) +
    "." +
    params.value.substring(5, 7) +
    "." +
    params.value.substring(0, 4)
  );
}

function getRandomInt(min, max) {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
