import { GetContextMenuItemsParams, GetRowIdParams, MenuItemDef, RowNode } from 'ag-grid-community';

import { AlertService } from '../../vsb-providers/alert.service';
import { HttpParams } from '@angular/common/http';
import { ScriptLoaderService } from '../../_services/script-loader.service';
import { Component, OnInit, ViewChild, HostListener } from '@angular/core';
import { DataService } from '../../vsb-providers/data.service';
import { ToastsManager } from 'ng2-toastr';
import {formatDate} from '@angular/common';
import { registerLocaleData } from '@angular/common';
import localeDe from '@angular/common/locales/de';
import { GlobalService } from '../../vsb-providers/global.service';
import { TranslateService } from '@ngx-translate/core';
import { NgxLoadingSpinnerService } from '@k-adam/ngx-loading-spinner';
import { MbscFormOptions } from '@mobiscroll/angular';
import { isNumeric } from 'rxjs/internal-compatibility';
declare var $;
declare var moment;
declare const WinBox: any;

interface StatusParams {
  zone: string;
  reihe: string | null;
  platz: string | null;
  isSperren: string;
}

@Component({
  selector: 'app-permission',
  templateUrl: './verwalten-plaetze.component.html',
})

export class VerwaltenPlaetzeComponent implements OnInit {

  @ViewChild('haupttabelleGrid') haupttabelleGrid;

  getRowNodeId;
  rowGroupPanelShow;
  haupttabelle_defaultColDef;
  haupttabelle_contextMenuItems;
  haupttabelle_columnTypes;
  hauptTabs_berechtigung : any;
  hauptTabs_bearbeiten_berechtigung : any;
  haupttabelle_selectedRow  = null;
  haupttabelle_gridApi;
  haupttabelle_gridColumnApi;
  haupttabelle_rowClassRules: any;
  haupttabelle_countPassive = 0;
  haupttabelle_countAktive = 0;
  haupttabelle_columnDefs;
  haupttabelle_rowData:any[];
  haupttabelle_rowSelection;
  haupttabelle_hasChanges = false;
  refresh_button_disable = false;

  addzone_array: {
    winbox: any;
    winbox_id: any;
    zone_obj: any;
    modus: string;
    lagerungstypen_list : [],
    platztypen_list : [],
    platzstatus_list : [],
  }[] = [];

  multi: MbscFormOptions = {
    theme: "ios",
    themeVariant: "light",
    lang: "de",
    inputStyle: "box",
    labelStyle: "floating",
  };

  constructor(private translate : TranslateService,public globalService : GlobalService, private _script: ScriptLoaderService, private dataService : DataService, private alertService : AlertService,
    private spinnerService: NgxLoadingSpinnerService
  ) {
    this.haupttabelle_rowSelection = "multiple";
    this.rowGroupPanelShow = "always";

    registerLocaleData(localeDe, 'de');

    this.haupttabelle_defaultColDef = {
      resizable: true,
      editable: false,
     enableRowGroup: true,
      floatingFilter : false,
      suppressMenu: false
   
    };
    

    this.getRowNodeId = function(data) {
      return data.REFNR;
    };

  

    this.haupttabelle_columnTypes = {

      euDateColumn: {
            valueFormatter: euCellRenderer,
            filterParams:{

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
          

                  var cellDate = new Date(year,month,day);
                if (cellDate < filterLocalDateAtMidnight) {
                  return -1;
                  } else if (cellDate > filterLocalDateAtMidnight) {
         
                      return 1;
                  } else {
     
                      return 0;
                  }
              }
          }
  
        }
      }

      this.haupttabelle_contextMenuItems = (params) => {
        return this.getHaupttabelle_contextMenuItems(params);
      };


    this.haupttabelle_rowClassRules = {
      "active_freigaben": function(params)
      {
       try {
        if (params.node.data.ISCHECKED == 'TRUE') {
          return true;
        }
      } catch (ex) {
      }
      }
    }

  }



  getHaupttabelle_contextMenuItems(
    params: GetContextMenuItemsParams
  ): (string | MenuItemDef)[] {

    let contextMenuItems : any;


    if (params.node && params.node.group && params.node.field === 'PLAZONE') {

    contextMenuItems =
      [
        {
          // custom item
          name: this.translate.instant("ZONE_BEARBEITEN"),
          action: () => {
  
            this.getZonePopupData(params.node?.key, null);
          },
          icon: '<i class="fa fa-add" aria-hidden="true"></i>',
        },
        {
        // custom item
       name: this.translate.instant("ZONE_SPERREN"),
        action: () => {

          const selectedNodes = this.haupttabelleGrid.api.getSelectedNodes();

          if (this.areSelectedRowsSameGroupLevel(selectedNodes)) {
          const sperrStatusParamsArray: StatusParams[] = [];
          selectedNodes.forEach(node => {

           sperrStatusParamsArray.push({
              zone: node.key,
              reihe: null, // replace with actual value if needed
              platz: null, // replace with actual value if needed
              isSperren: "1",
            })
          });

          this.setSperrStatus(sperrStatusParamsArray);
      
        }
        },
        icon: '<i class="fa fa-lock" aria-hidden="true"></i>',
      },
      {
        // custom item
        disabled: params.node?.aggData.FREI != 0 || params.node?.aggData.RESERVIERT != 0 || params.node?.aggData.BELEGT != 0,
        name: this.translate.instant("ZONE_ENTSPERREN"),
        action: () => {

          const selectedNodes = this.haupttabelleGrid.api.getSelectedNodes();
          
          if (this.areSelectedRowsSameGroupLevel(selectedNodes)) {
            const sperrStatusParamsArray: StatusParams[] = [];
            selectedNodes.forEach(node => {
              sperrStatusParamsArray.push({
                 zone: node.key,
                 reihe: null, // replace with actual value if needed
                 platz: null, // replace with actual value if needed
                 isSperren: "0",
               })
             });
   
             this.setSperrStatus(sperrStatusParamsArray);
        }
      },
        icon: '<i class="fa fa-unlock" aria-hidden="true"></i>',
      },
      {
        // custom item
        disabled: params.node?.aggData.FREI > 0 || params.node?.aggData.BELEGT > 0 || params.node?.aggData.RESERVIERT > 0,
        name: this.translate.instant("ZONE_LOESCHEN"),
        action: () => {

          const selectedNodes = this.haupttabelleGrid.api.getSelectedNodes();
          if (this.areSelectedRowsSameGroupLevel(selectedNodes)) {
            const deleteParamsArray: StatusParams[] = [];
            selectedNodes.forEach(row => {
            if (row.aggData.FREI == 0 && row.aggData.BELEGT == 0 && row.aggData.RESERVIERT == 0) {
              deleteParamsArray.push({
                zone:  row.key,
                reihe: null,
                platz: null, 
                isSperren: null,
              })
              // Only perform action if the row is not locked
              }
          });

          this.deletePlaetze(deleteParamsArray);
        }


        },
        icon: '<i class="fa fa-trash" aria-hidden="true"></i>',
      }];
    } else if  (params.node && params.node.group && params.node.field === 'PLAREIHE') {

      contextMenuItems =
        [ 
         {
          // custom item
          disabled: false,
          name: this.translate.instant("REIHE_BEARBEITEN"),

          // shortcut: 'Strg + D',
          action: () => {
            this.getZonePopupData(params.node?.parent?.key, params.node?.key);
            // console.log('Windows Item Selected');
          },
          icon: '<i class="fa fa-add" aria-hidden="true"></i>',
        },
        {
          // custom item
          disabled: false,
          name: this.translate.instant("REIHE_SPERREN"),
          // shortcut: 'Strg + D',
          action: () => {

            const selectedNodes = this.haupttabelleGrid.api.getSelectedNodes();
       
            if (this.areSelectedRowsSameGroupLevel(selectedNodes)) {
              const sperrStatusParamsArray: StatusParams[] = [];
              selectedNodes.forEach(row => {
                sperrStatusParamsArray.push({
                  zone: row.parent.key,
                  reihe: row.key,
                  platz: null, 
                  isSperren: "1",
                })
              });
    
              this.setSperrStatus(sperrStatusParamsArray);
         }
       },
          icon: '<i class="fa fa-lock" aria-hidden="true"></i>',
        },
        {
          // custom item
          disabled: params.node?.aggData.GESPERRT == 1,
          name: this.translate.instant("REIHE_ENTSPERREN"),
          // shortcut: 'Strg + D',
          action: () => {

            const selectedNodes = this.haupttabelleGrid.api.getSelectedNodes();
       
            if (this.areSelectedRowsSameGroupLevel(selectedNodes)) {
              const sperrStatusParamsArray: StatusParams[] = [];
        
              selectedNodes.forEach(row => {
                sperrStatusParamsArray.push({
                  zone: row.parent.key,
                  reihe: row.key,
                  platz: null, 
                  isSperren: "0",
                })
              });
    
              this.setSperrStatus(sperrStatusParamsArray);
         }
       },
          icon: '<i class="fa fa-unlock" aria-hidden="true"></i>',
        },
        {
          // custom item
          disabled: params.node?.aggData.FREI > 0 || params.node?.aggData.BELEGT > 0 || params.node?.aggData.RESERVIERT > 0,
          name: this.translate.instant("REIHE_LOESCHEN"),
          // shortcut: 'Strg + D',
          action: () => {
            const selectedNodes = this.haupttabelleGrid.api.getSelectedNodes();
            if (this.areSelectedRowsSameGroupLevel(selectedNodes)) {
              const deleteParamsArray: StatusParams[] = [];
              selectedNodes.forEach(row => {
              if (row.aggData.FREI == 0 && row.aggData.BELEGT == 0 && row.aggData.RESERVIERT == 0) {
                deleteParamsArray.push({
                  zone:  row.parent.key,
                  reihe: row.key,
                  platz: null, 
                  isSperren: null,
                })
                // Only perform action if the row is not locked
                }
            });

            this.deletePlaetze(deleteParamsArray);
          }
          },
          icon: '<i class="fa fa-trash" aria-hidden="true"></i>',
        }
      
      ];
      } else if  (params.node && !params.node.group) {
        contextMenuItems =
        [{
          // custom item
          disabled: params.node?.data.GESPERRT == 1 || params.node?.data.PLAREFNR != 0,
          name: this.translate.instant("PLATZ_SPERREN"),
          // shortcut: 'Strg + D',
          action: () => {

            const selectedNodes = this.haupttabelleGrid.api.getSelectedNodes();
            if (this.areSelectedRowsSameGroupLevel(selectedNodes)) {
              const sperrStatusParamsArray: StatusParams[] = [];
              selectedNodes.forEach(row => {
              if (!row.data.GESPERRT && row.data.PLAREFNR == 0) {
                sperrStatusParamsArray.push({
                  zone: row.data.PLAZONE,
                  reihe: row.data.PLAREIHE,
                  platz: row.data.PLAPLATZ, 
                  isSperren: "1",
                })
              }});
              
              this.setSperrStatus(sperrStatusParamsArray);
              

            }
          },
          icon: '<i class="fa fa-lock" aria-hidden="true"></i>',
        },
        {
          // custom item
          disabled: params.node?.data.FREI == 1 || params.node?.data.PLAREFNR != 0,
          name: this.translate.instant("PLATZ_ENTSPERREN"),
          // shortcut: 'Strg + D',
          action: () => {
            const selectedNodes = this.haupttabelleGrid.api.getSelectedNodes();
            if (this.areSelectedRowsSameGroupLevel(selectedNodes)) {
              const sperrStatusParamsArray: StatusParams[] = [];
              selectedNodes.forEach(row => {
                if (!row.data.FREI && row.data.PLAREFNR == 0) {
                  // Only perform action if the row is not already unlocked and PLAREFNR is 0
                  sperrStatusParamsArray.push({
                    zone: row.data.PLAZONE,
                    reihe: row.data.PLAREIHE,
                    platz: row.data.PLAPLATZ, 
                    isSperren: "0",
                  })
                }});
                
                this.setSperrStatus(sperrStatusParamsArray);
            }
      
          },
          icon: '<i class="fa fa-unlock" aria-hidden="true"></i>',
        },
        {
          // custom item
          disabled: params.node?.data.GESPERRT == 0,
          name: this.translate.instant("PLATZ_LOESCHEN"),
          // shortcut: 'Strg + D',
          action: () => {
       
            const selectedNodes = this.haupttabelleGrid.api.getSelectedNodes();
            if (this.areSelectedRowsSameGroupLevel(selectedNodes)) {
              const deleteParamsArray: StatusParams[] = [];
              selectedNodes.forEach(row => {
              if (row.data.GESPERRT == 1) {
                deleteParamsArray.push({
                  zone: row.data.PLAZONE,
                  reihe: row.data.PLAREIHE,
                  platz: row.data.PLAPLATZ, 
                  isSperren: null,
                })
                // Only perform action if the row is not locked
                }
            });

            this.deletePlaetze(deleteParamsArray);
    
          }
          },
          icon: '<i class="fa fa-trash" aria-hidden="true"></i>',
        }];

      }

    return contextMenuItems;
  }


  ngOnInit() {
    setTimeout(()=> {
      this.set_HauptTabelle();
    }, 500);
    let PROGRAMM_Freigaben1320 = 46;
 //   this.getProgsBerechtigungForUser(PROGRAMM_Freigaben1320)
  }

  ngAfterViewInit(): void {

  }

  getRowId = (params: GetRowIdParams) => {
    return JSON.stringify(params.data);
  }

  areSelectedRowsSameGroupLevel(selectedRows: RowNode[]): boolean {
    if (selectedRows.length === 0) {
      return true; // No rows selected, consider as same group level
    }
  
    const firstGroupLevel = selectedRows[0].level;
    return selectedRows.every(row => row.level === firstGroupLevel);
  }

  checkIfZoneSpeichernButtonDisabled(zone_obj) {
    if (
      zone_obj.zone.trim().length == 0 ||
      (zone_obj.von_reihe == null || zone_obj.von_reihe.trim().length  == 0 || zone_obj.von_reihe == 0) ||
      (zone_obj.bis_reihe == null  || zone_obj.bis_reihe.trim().length  == 0|| zone_obj.bis_reihe == 0) ||
      (zone_obj.anzahl_plaetze == null  || zone_obj.anzahl_plaetze.trim().length  == 0 || zone_obj.anzahl_plaetze == 0)  ||
      zone_obj.lagerungstyp == "" ||
      zone_obj.platztyp  == ""
    ) {
      return true;
    }

    let auslastung_warnwert = zone_obj.auslastung_warnwert;

    if (auslastung_warnwert == null || auslastung_warnwert.length == 0)
    {
      auslastung_warnwert = "0";
    }

    if (!isNumeric(zone_obj.von_reihe) || !isNumeric(zone_obj.bis_reihe) || !isNumeric(zone_obj.anzahl_plaetze) || !isNumeric(auslastung_warnwert))
    {
      return true;
    }

    if (parseInt(zone_obj.von_reihe) > parseInt(zone_obj.bis_reihe))
    {
      return true;
    }

    return false;
  }


  set_HauptTabelle() {

    if (this.haupttabelleGrid.api !== undefined)
    {
    var filters = this.haupttabelleGrid.api.getFilterModel();
    var selectedRows =  this.haupttabelleGrid.api.getSelectedRows();
    }


    this.spinnerService.show();
    
    let params = new HttpParams();
    this.dataService.call('PlaetzeVerwaltenView', 'getVerwaltenPlaetzeTable', params).subscribe((data) => {

      if (data != null)
      {
        this.haupttabelle_columnDefs = data.columndef;
        console.log(data.columndef);

        for (let columndef of this.haupttabelle_columnDefs)
        {

          if (columndef.field == "PLAREFNR" || columndef.field == "FZDFGNR")
          {
            columndef.floatingFilter = true;
          }

//          alert("data loaded");

          if (columndef.field == "PLAZONE" || columndef.field == "PLAREIHE")
          {
            columndef.rowGroup = true;
            columndef.hide = true;
          }

          if (columndef.field == "PLAPLATZ")
          {
            columndef.maxWidth = 80;
            columndef.cellRenderer = params => {

              if (!params.node.group)
              {
                if (params.node.data.PLAREFNR != 0)
                {
                  return "<span>" + params.value + "<i style='color: red; margin-left: 5px; font-weight: 700;' class='fa fa-circle'></i><span>";
                }

                if (params.node.data.RESERVIERT != 0)
                {
                  return "<span>" + params.value + "<i style='color: orange; margin-left: 5px; font-weight: 700' class='fa fa-bookmark'></i><span>";
                }

                if (params.node.data.GESPERRT != 0)
                {
                  return "<span>" + params.value + "<i style='color: red; margin-left: 5px; font-weight: 700;' class='fa fa-lock'></i><span>";
                }

                if (params.node.data.FREI != 0)
                {
                  return "<span>" + params.value + "<i style='color: green; margin-left: 5px; font-weight: 700;' class='fa fa-circle'></i><span>";
                }

                return params.value;


               } else {

                if (params.node.allChildrenCount == params.node?.aggData.GESPERRT)
                {
                  return "<i style='color: red; margin-left: 5px; font-weight: 700;' class='fa fa-lock'></i><span>";
                }

                if (params.node?.aggData.FREI == 0)
                {
                  return "<i style='color: red; margin-left: 5px; font-weight: 700;' class='fa fa-circle'></i><span>";
                }

                if (params.node.allChildrenCount == params.node?.aggData.FREI)
                {
                  return "<i style='color: green; margin-left: 5px; font-weight: 700;' class='fa fa-circle'></i><span>";
                }

                return "<i style='color: orange; margin-left: 5px; font-weight: 700;' class='fa fa-circle'></i><span>";
           
               }
            }
          }

          if (columndef.field == "BELEGT" || columndef.field == "FREI" || columndef.field == "GESPERRT" || columndef.field == "RESERVIERT")
          {
            columndef.aggFunc = 'sum';
            columndef.valueFormatter = this.valueAggFuncFormatter;
            columndef.maxWidth = 120;
            columndef.headerName = this.translate.instant(columndef.field);
          }
          
          if (columndef.field == 'PLSWARN')
          {

            columndef.hide = true;
            columndef.aggFunc = 'max';
          }

          if (columndef.field == 'AUSLASTUNG')
          {
            columndef.headerName = this.translate.instant(columndef.field);
            columndef.valueFormatter = this.valueFormatterTest;
             columndef.aggFunc = params => { 
              
              return null;
          } 
           columndef.cellStyle = params => {
              if (params.node.group) {


                if ((params.node.aggData.AUSLASTUNG  > params.node.aggData.PLSWARN) &&  params.node.aggData.PLSWARN != 0)
                {
                  return {color: 'red', fontWeight: '700'};
                }

               // params.node.PLS
                  //mark police cells as red
                  return {color: 'green', fontWeight: '700'};
              } 
              return {};
          }


          }
        }

        this.haupttabelleGrid.api.setRowData(data.rowdata);
        setTimeout(() => {
          this.haupttabelleGrid.api.redrawRows();
         }, 0); 


        setTimeout(() => {
          this.onresize(this.haupttabelleGrid.api, this.haupttabelleGrid.columnApi, this.haupttabelle_columnDefs);
        }, 100);
      }

    });
  }



  valueFormatterTest(params) {

    if (params.node.group)
    {
      //alert(params.node.aggData.FREI);
  
      let result = 100 * (params.node.allChildrenCount - params.node.aggData.FREI) / params.node.allChildrenCount;
      let result_float = parseFloat(result.toFixed(2));

      if (params.node.aggData.AUSLASTUNG != result_float)
      {
        params.node.aggData.AUSLASTUNG = result_float;
      }

      return result_float + "%";
    } else {
      return "";
    }
  }

  
  valueAggFuncFormatter(params) {

    if (!params.node.group)
    {
        return "";
    }
  }


  speichereVerwaltenZoneDialog(addzone, modus) {

    this.spinnerService.show();
    
    let params = new HttpParams();
    params = params.append("zone_obj_json", encodeURIComponent(JSON.stringify(addzone.zone_obj)));
    params = params.append("modus", modus);
    this.dataService
      .call("PlaetzeVerwaltenView", "speichereVerwaltenZone", params)
      .subscribe((data) => {
        this.spinnerService.hide();

        if (data != null) {
          if (addzone.winbox != null) {
            addzone.winbox.close();
          }

          this.addzone_array = this.addzone_array.filter(function (obj) {
            return obj.winbox_id !== addzone.winbox_id;
          });

          this.set_HauptTabelle();
          //this.winbox_map.get(this.currentFahrzeug.FZDREFNR).close();
        }
      });
  }


  speichereVerwaltenReiheDialog(addzone, modus) {

    this.spinnerService.show();
    
    let params = new HttpParams();
    params = params.append("zone_obj_json", JSON.stringify(addzone.zone_obj));
    params = params.append("modus", modus);
    this.dataService
      .call("PlaetzeVerwaltenView", "speichereVerwaltenReihe", params)
      .subscribe((data) => {
        this.spinnerService.hide();

        if (data != null) {
          if (addzone.winbox != null) {
            addzone.winbox.close();
          }

          this.addzone_array = this.addzone_array.filter(function (obj) {
            return obj.winbox_id !== addzone.winbox_id;
          });

          this.set_HauptTabelle();
          //this.winbox_map.get(this.currentFahrzeug.FZDREFNR).close();
        }
      });
  }


  setSperrStatus(sperrStatusParamsArray) {

    this.spinnerService.show();
    
    let params = new HttpParams();
    params = params.append("sperrStatusParamsArray", encodeURIComponent(JSON.stringify(sperrStatusParamsArray)));

    this.dataService
      .call("PlaetzeVerwaltenView", "setSperrStatus", params)
      .subscribe((data) => {
        this.spinnerService.hide();
        this.set_HauptTabelle();
      });
  }


  deletePlaetze(deleteParamsArray) {

    this.spinnerService.show();
    
    let params = new HttpParams();
    params = params.append("deleteParamsArray", encodeURIComponent(JSON.stringify(deleteParamsArray)));

    this.dataService
      .call("PlaetzeVerwaltenView", "deletePlaetze", params)
      .subscribe((data) => {
        this.spinnerService.hide();
        this.set_HauptTabelle();
      });
  }


  onSelectionChanged() {
    const selectedNodes = this.haupttabelleGrid.api.getSelectedNodes();
    if (selectedNodes.length > 1) {
      const firstGroupLevel = selectedNodes[0].level;
      const hasDifferentGroupLevel = selectedNodes.some(node => node.level !== firstGroupLevel);
      if (hasDifferentGroupLevel) {
        // Deselect all nodes if they have different group levels
        selectedNodes.forEach(node => node.setSelected(false));
      }
    }
  }

  getZonePopupData(selected_zone : any, selected_reihe : any) {


    let modus = selected_zone == null ? "NEW" : "EDIT";

    let params = new HttpParams();
    if (selected_zone != null)
    {
    params = params.append("selected_zone", encodeURIComponent(selected_zone));
    }
    if (selected_reihe != null)
    {
    params = params.append("selected_reihe", selected_reihe);
    }

    this.spinnerService.show();

    this.dataService
      .call("PlaetzeVerwaltenView", "getZoneVerwaltenPopupData", params)
      .subscribe((data) => {
        if (data != null) {
          let random_id =
            "dialog-add-zone" +
         //   this.currentFahrzeug.FZDREFNR +
            "_" +
            getRandomInt(1, 999999);

          let winbox = new WinBox(
            "VERWALTEN_ZONE",
            {
              x: "center",
              fullscreen: false,
              y: "center",
              //  width: "50%",
              height: "70%",
              class: "winbox-primary no-full",

              onclose: () => {
                this.addzone_array = this.addzone_array.filter(function (
                  obj
                ) {
                  return obj.winbox_id !== random_id;
                });
              },
            }
          );
          let zone_object : any;

          if (data.hasOwnProperty("zone_object") && data.zone_object != null) {
            zone_object = data.zone_object;
          } else {
            zone_object = this.getNewVerwaltenZoneObject();
            }

          if (selected_reihe != null)
          {
            zone_object.selected_reihe = selected_reihe;
          }

          if (zone_object.auslastung_warnwert == 0)
          {
            zone_object.auslastung_warnwert = null;
          }

          this.addzone_array.push({
            winbox: winbox,
            modus: modus,
            winbox_id: random_id,
            zone_obj: zone_object,
            lagerungstypen_list: data.lagerungstypen_list,
            platztypen_list: data.platztypen_list,
            platzstatus_list: data.platzstatus_list,
         });

          setTimeout(() => {
            winbox.mount(document.getElementById(random_id));
          }, 40);
        }
      });
  }

  getNewVerwaltenZoneObject() {
    return {
      zone : "",
      selected_reihe: null,
      von_reihe: null,
      bis_reihe: null,
      anzahl_plaetze:  null,
      lagerungstyp: "",
      platztyp: "",
      platzstatus: "",
      auslastung_warnwert:  null,
    };
  }

  onExcelExport(only_selected) {
    //var timeDate =    formatDate(new Date(), "yyyy.MM.dd_hh.mm.ss", "de");
    var timeDate = moment().format("YYYY.MM.DD_hh.mm.ss")
    console.log(this.haupttabelle_columnDefs);

    var params = {
      fileName:
        "YMS_" +
        this.translate.instant("VERWALTEN_PLAETZE") +
        "_" +
        timeDate +
        ".xlsx",
      sheetName: this.translate.instant("PLATZVERWALTUNG"),
      onlySelected: only_selected,
    };

    this.haupttabelleGrid.api.exportDataAsExcel(params);

  }
  autoSizeAll(gridColumnApi) {
    var allColumnIds = [];
    gridColumnApi.getAllColumns().forEach(function(column) {
      allColumnIds.push(column.colId);
    });
    gridColumnApi.autoSizeColumns(allColumnIds);
  }


  onFilterTextBoxChanged()
  {
    var tmpObject = <HTMLInputElement> document.getElementById("filter-text-box");
    this.haupttabelleGrid.api.setQuickFilter(tmpObject.value);
  }

/*  getProgsBerechtigungForUser(prg_id_nr) {
    let params = new HttpParams();
    params = params.append("prg", prg_id_nr)
    this.dataService.call('BerechtigungGlobalView', 'berechtigung_get_value', params).subscribe((data) => {

      if (data != null)
      {
        console.log(data);
        this.hauptTabs_berechtigung = data[4];
        this.hauptTabs_bearbeiten_berechtigung = data[21];
        this.selectedTab = 0;
        $('[href="#tab-' + this.selectedTab + '"]').tab('show');
        this.tabClicked(this.selectedTab);
      }
    })
  }

*/

  

  refreshHaupttabelle()
  {

  // this.haupttabelleGrid.api.deselectAll();
    this.set_HauptTabelle();
  }


  onresize(gridApi, gridColumnApi, columnsDef) {
    if (columnsDef.length <= 12 && columnsDef.length > 0) {
      setTimeout(() => {
          gridApi.sizeColumnsToFit();
      }, 3);
    } else {
      this.autoSizeAll(gridColumnApi);
    }
  }
}

  function  euCellRenderer(params) {
    if (params.value == '0001-01-01')
    {
      return "-";
    }
    return moment(params.value).format('DD.MM.YYYY');
  }

  

  function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }