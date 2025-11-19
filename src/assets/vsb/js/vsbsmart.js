
$.ajaxSetup({
	scriptCharset: "utf-8",
	contentType: "application/x-www-form-urlencoded; charset=UTF-8"
});


var vsb = {

	AktInput: null,
	s: {
		system: {
			fehler: {
				PROBLEM_1_ANWENDUNG_SCHLIESSEN: -1,
				PROBLEM_2_BENUTZER_FRAGE_ANWENDUNG_SCHLIESSEN: -2,
				PROBLEM_3_SCHWER_BENUTZER_NACHRICHTEN: -3,
				PROBLEM_4_MITTEL_BENUTZER_NACHRICHTEN: -4,
				PROBLEM_5_LOW_BENUTZER_NACHRICHTEN: -5,
				OK: 1,
				OK_BENUTZER_NACHRICHTEN: 2,
				IMG_onerror: function (thisObj, neuSrc) {
					thisObj.src = neuSrc;
				}

			},
			CONTEXTPATH: ""
		},

		Project: {},
		StrTools: {
			SPLIT1: "\x01",
			SPLIT2: "\x02",
			SPLIT3: "\x03"
		},
		datumtools: {
			AlteDValue: "",
			AlteZValue: "",
			getFormat_dd_mm_jjjj: function (string) {
				if (string == null)
					return "";
				if (string.length < 10)
					return string
				return string.substring(8, 10) + "." + string.substring(5, 7)
					+ "." + string.substring(0, 4);
			},
			getFormat_HH_MM: function (string) {
				if (string == null)
					return "";
				if (string.length < 16)
					return string
				return string.substring(11, 13) + ":"
					+ string.substring(14, 16);
			},

			getZeitFormat_HH_MM: function (date) {

				return DatumVorb(date.getHours()) + ":"
					+ DatumVorb(date.getMinutes());
			},
			F_AndereDatumFelderAnpassen_Str: function (VonDatumObj, VonZeitObj,
				BisDatumObj, BisZeitObj) {

				vsb.s.datumtools.F_AndereDatumFelderAnpassen(document
					.getElementById(VonDatumObj), document
						.getElementById(VonZeitObj), document
							.getElementById(BisDatumObj), document
								.getElementById(BisZeitObj));

			},

			F_AndereDatumFelderAnpassen: function (VonDatumObj, VonZeitObj,
				BisDatumObj, BisZeitObj) {

				// alert(vsb.s.datumtools.AlteDValue+
				// "/t"+vsb.s.datumtools.AlteZValue);
				var VonDatum = VonDatumObj.value;
				var VonZeit = VonZeitObj.value;
				var BisDatum = BisDatumObj.value;
				var BisZeit = BisZeitObj.value;

				if (BisDatum == "") {

					BisDatumObj.value = VonDatum;
					BisZeitObj.value = VonZeit;
					return;
				}

				if (vsb.s.datumtools.AlteDValue == "") {
					return;
				}
				if (VonDatum == "") {
					return;
				}

				var ALTEDATEOBJ = getDateObj(vsb.s.datumtools.AlteDValue,
					vsb.s.datumtools.AlteZValue);


				var VONDATEOBJ = getDateObj(VonDatum, VonZeit);

				var Diff = VONDATEOBJ.getTime() - ALTEDATEOBJ.getTime();

				var BISDATEOBJ = getDateObj(BisDatum, BisZeit);


				var ErgebnissDate = new Date(BISDATEOBJ.getTime() + Diff);
				BisDatumObj.value = getDateFormat_dd_MM_yyyy(ErgebnissDate);

				BisZeitObj.value = vsb.s.datumtools
					.getZeitFormat_HH_MM(ErgebnissDate);

			},

			F_AlteValueDatumUndZeit_Str: function (VonDatumObj, VonZeitObj) {
				vsb.s.datumtools.AlteDValue = document
					.getElementById(VonDatumObj).value;
				vsb.s.datumtools.AlteZValue = document
					.getElementById(VonZeitObj).value;

			},

			F_AlteValueDatumUndZeit: function (VonDatumObj, VonZeitObj) {
				vsb.s.datumtools.AlteDValue = VonDatumObj.value;
				vsb.s.datumtools.AlteZValue = VonZeitObj.value;

			}
		}
	},
	CountPlus: 0,
	fenster: {},
	table: {},
	split_1_2_toArrays: function (data_string_split1_2) {

		var rows = data_string_split1_2.split("\x01");
		var rows_length = rows.length;
		if (rows_length == 1) {
			if (data_string_split1_2 == "")
				return [];
		}

		var split2 = "\x02";
		for (var i = 0; i < rows_length; i++) {
			rows[i] = rows[i].split(split2);
		}
		return rows;

	}

};

 vsb.s.system.CONTEXTPATH = "http://localhost:8080/web_yms/";
 vsb.s.system.TOMCAT_PATH = "http://localhost:8080";

vsb.tools = {};
vsb.effect = {};
vsb.tools.string = {};
vsb.tools.string.Nur_erlaub_ASCII = function (thisEvent) {
	if (thisEvent.keyCode > 127) {
		thisEvent.returnValue = false;
	}
};
vsb.jquery = {
	selectors: {}
};
vsb.dom = {};
vsb.date = {
	EIN_TAG_HAT_MILISEKUNDEN: 86400000,
	get_datum_zeit_jetzt: function () {
		var now = new Date();
		return DatumVorb(now.getDate()) + "." + DatumVorb(now.getMonth() + 1)
			+ "." + now.getFullYear() + " " + DatumVorb(now.getHours())
			+ ":" + DatumVorb(now.getMinutes()) + ":"
			+ DatumVorb(now.getSeconds());
	},
	getDateFormat: function (date, format, trennung) {
		if (format == "ddMMyyyy")
			return DatumVorb(date.getDate()) + trennung
				+ DatumVorb(date.getMonth() + 1) + trennung
				+ date.getFullYear();
		if (format == "yyyyMMdd")
			return date.getFullYear() + trennung
				+ DatumVorb(date.getMonth() + 1) + trennung
				+ DatumVorb(date.getDate());
		if (format == "kkmm")
			return DatumVorb(date.getHours()) + trennung
				+ DatumVorb(date.getMinutes());
		if (format == "kkmmss")
			return DatumVorb(date.getHours()) + trennung
				+ DatumVorb(date.getMinutes()) + trennung
				+ DatumVorb(date.getSeconds());
		else
			return DatumVorb(date.getDate()) + trennung
				+ DatumVorb(date.getMonth() + 1) + trennung
				+ date.getFullYear();
	},

	generatecompareArray_G: 1,
	generatecompareArray_BIDI: function (i, typ) {
		var R, r;
		if (vsb.date.generatecompareArray_G == i) {
			R = -1;
			r = 1;
			vsb.date.generatecompareArray_G = -1;
		} else {
			R = 1;
			r = -1;
			vsb.date.generatecompareArray_G = i;
		}

		if (typ == "S") {
			return function compareArray(A, B) {
				A = A[i];
				B = B[i];
				if (A < B)
					return R;
				else if (A > B)
					return r;
				else
					return 0;
			};
		} else if (typ == "D") {
			return function compareArray(A, B) {
				A = A[i];
				B = B[i];
				A = A.substring(6, 10) + A.substring(3, 5) + A.substring(0, 2);
				B = B.substring(6, 10) + B.substring(3, 5) + B.substring(0, 2);
				if (A < B)
					return R;
				else if (A > B)
					return r;
				else
					return 0;
			};
		} else if (typ == "I") {
			return function compareArray(A, B) {
				A = parseInt(A[i]);
				B = parseInt(B[i]);
				if (A < B)
					return R;
				else if (A > B)
					return r;
				else
					return 0;
			};
		} else if (typ == "F") {
			return function compareArray(A, B) {
				A = parseFloat(A[i]);
				B = parseFloat(B[i]);
				if (A < B)
					return R;
				else if (A > B)
					return r;
				else
					return 0;
			};
		} else {
			return function compareArray(A, B) {
				A = A[i];
				B = B[i];
				if (A < B)
					return R;
				else if (A > B)
					return r;
				else
					return 0;
			};
		}
	}
};
vsb.cache = {};
vsb.tools.string = {};
vsb.dialoge = {
	HideStandardEffect: {
		effect: "scale",
		direction: "horizontal"
	}
};

vsb.lang = {};
vsb.lang.Arrays = {};
vsb.window = {
	ArrayWindow_Open: []
};
vsb.html = {
	select: {},
	css: {
		color: {
			hexa: function () {
				var letters = '0123456789ABCDEF'.split('');
				var color = '#';
				for (var i = 0; i < 6; i++) {
					color += letters[Math.floor(Math.random() * 16)];
				}
				return color;
			},
			rgba: function () {
				return "rgba(" + Math.floor(Math.random() * 256) + ","
					+ Math.floor(Math.random() * 256) + ","
					+ Math.floor(Math.random() * 256) + ", 0.5)";
			}
		}
	},
	input: {

		text: {

			focus_onblur_interne_title: function (thisObj) {
				HFocus(thisObj);
				if (!thisObj.InterneTitleStatus) {
					thisObj.InterneTitleStatus = true;
					thisObj.InterneTitle = thisObj.value;
					thisObj.value = '';

				}

				thisObj.onblur = function () {
					HNFocus(thisObj);
					if (thisObj.value == "") {
						thisObj.InterneTitleStatus = false;
						thisObj.value = thisObj.InterneTitle;

					}
				};
			}
		}
	}
};

function DatumVorb(datum) {
	if (parseInt(datum)) {
		datum = parseInt(datum);
	}
	return datum < 10 ? "0" + datum : "" + datum;
}

vsb.value01 = "";
vsb.tools.string.Nur_erlaub_ASCII = function (thisEvent) {
	if (thisEvent.keyCode > 127) {
		thisEvent.returnValue = false;
	}
};

vsb.window.closeAlleFenster = function () {
	var ArrayWindow_Open = vsb.window.ArrayWindow_Open;
	var tmp;
	for (var i = 0; i < ArrayWindow_Open.length; i++) {
		tmp = ArrayWindow_Open[i];
		if (tmp == null || tmp == undefined || tmp.closed)
			continue;
		tmp.close();
	}
};

vsb.Ajax = function (AktionClass, ParamObj, Callback) {
	var ajax = null;
	ajax = $
		.post(
			AktionClass,
			ParamObj,
			function (data, textStatus) {
				var AlertCode = ajax.getResponseHeader("alert");
				if (AlertCode == null || AlertCode == "") {
					if (Callback != null)
						Callback(data, ajax, textStatus);
					return true;
				}


				var alertMeldung = ajax
					.getResponseHeader("alertMeldung");

				if (vsb.s.system.fehler.OK_BENUTZER_NACHRICHTEN == AlertCode) {
					WartenSieNichtMehrSofort();
					WartenMeldungSteurung6000(true, alertMeldung);

					Callback(data, ajax, textStatus);

					return true;

				} else if (vsb.s.system.fehler.PROBLEM_1_ANWENDUNG_SCHLIESSEN == AlertCode) {
					Beenden(ajax);

				} else if (vsb.s.system.fehler.PROBLEM_2_BENUTZER_FRAGE_ANWENDUNG_SCHLIESSEN == AlertCode) {
					WartenSieNichtMehrSofort();
					WartenMeldungSteurung6000(false, alertMeldung);
					ConfirmRausOderWeiter(ajax, alertMeldung);

				} else if (vsb.s.system.fehler.PROBLEM_3_SCHWER_BENUTZER_NACHRICHTEN == AlertCode) {
					WartenSieNichtMehrSofort();
					WartenMeldungSteurung6000(false, alertMeldung);
					alert(alertMeldung);
					Callback(data, ajax, false);
				} else if (vsb.s.system.fehler.PROBLEM_4_MITTEL_BENUTZER_NACHRICHTEN == AlertCode) {
					WartenSieNichtMehrSofort();
					WartenMeldungSteurung6000(false, alertMeldung);
					Callback(data, ajax, false);
				} else if (vsb.s.system.fehler.PROBLEM_5_LOW_BENUTZER_NACHRICHTEN == AlertCode) {
					WartenSieNichtMehrSofort();
					WartenMeldungSteurung6000(false, alertMeldung);
					Callback(data, ajax, textStatus);
				} else {
					WartenSieNichtMehrSofort();
					WartenMeldungSteurung6000(false, alertMeldung);
					alert(alertMeldung);
					Callback(data, ajax, false);
				}
				return true;
			});

};

vsb.log = function (message) {
	try {
		if (message == "clear")
			console.clear();
		console.log(message);
	} catch (exc) {
	}
};



function HFocus(thisObj) {
	thisObj.style.borderColor = 'navy';

}
function HNFocus(thisObj) {
	thisObj.style.borderColor = '';
}

function vsbsmart_onkeydown_EingabeFelder_Onclick(thisEvent, ObjName) {
	if (thisEvent.keyCode == 13)
		document.getElementById(ObjName).onclick();
}

function M1(thisObj) {
	var thisObjS = thisObj.style;
	var AktbackgroundColor = thisObjS.backgroundColor;
	var Aktcolor = thisObjS.color;
	thisObjS.backgroundColor = "#809eba";
	thisObjS.color = "#fff";
	thisObj.onmouseout = function () {

		thisObjS.backgroundColor = AktbackgroundColor;
		thisObjS.color = Aktcolor;
	};

	thisObj.onmousedown = function () {
		vsb.table.Akt_TRs(thisObj);
	};
	// onmousedown='CM(this);'

}

function M0(thisObj) {
	var thisObjS = thisObj.style;
	var AktbackgroundColor = thisObjS.backgroundColor;
	var Aktcolor = thisObjS.color;
	thisObjS.backgroundColor = "#809eba";
	thisObjS.color = "#fff";
	thisObj.onmouseout = function () {
		thisObjS.backgroundColor = AktbackgroundColor;
		thisObjS.color = Aktcolor;
	};

}

function M_c(thisObj) {
	var thisObjS = thisObj.style;
	var Aktcolor = thisObjS.color;
	thisObjS.color = "navy";
	thisObj.onmouseout = function () {
		thisObjS.color = Aktcolor;
	};
}

function checklength_innerText(thisObj, max) {
	var n = thisObj.innerText.length;
	if (n > max) // i is the maxlength of textarea which we have set to 80
	{
		alert("Your input= " + n + " Max " + max + "character are allowed.");
		thisObj.innerText = thisObj.innerText.substring(0, max);
		return true;
	}
	return false;
}

function getParameter_input(ID_TABELLE) {
	var param = "";
	var ID_TABELLE_var = document.getElementById(ID_TABELLE);
	var INPUT = ID_TABELLE_var.getElementsByTagName("INPUT");
	var hType;
	var h;
	var p;
	for (var i = 0; i < INPUT.length; i++) {
		h = INPUT[i];
		if (h == null)
			continue;
		p = h.getAttribute("p");
		if (p == null)
			continue;

		hType = h.type;
		if (hType == "text")
			param += "&" + p + "=" + encodeURIComponent(h.value);
		else if (hType == "checkbox")
			param += "&" + p + "=" + h.checked;

	}
	// alert(param);
	return param;

}

function getParameter_textarea(ID_TABELLE) {
	var param = "";
	var ID_TABELLE_var = document.getElementById(ID_TABELLE);
	// alert(ID_TABELLE_var);
	var INPUT = ID_TABELLE_var.getElementsByTagName("TEXTAREA");
	var h, n;
	for (var i = 0; i < INPUT.length; i++) {
		h = INPUT[i];
		n = h.getAttribute("p");
		if (n == null)
			continue;
		param += "&" + n + "=" + encodeURIComponent(h.innerHTML);
	}
	return param;
}

function getParameter_td(ID_TABELLE) {
	var param = "";
	var ID_TABELLE_var = document.getElementById(ID_TABELLE);
	var INPUT = ID_TABELLE_var.getElementsByTagName("TD");
	var h, n;
	for (var i = 0; i < INPUT.length; i++) {
		h = INPUT[i];
		n = h.getAttribute("p");
		if (n == null)
			continue;
		param += "&" + n + "=" + encodeURIComponent(h.innerHTML);
	}
	return param;
}

function getParameter_split1_1TR(TRObj) {
	var param = "";
	var cells = TRObj.cells;
	for (var i = 0; i < cells.length; i++) {
		param += "\x01" + cells[i].innerHTML;
	}

	return param;
}

function Beenden(req) {
	var message = "";
	if (req) {
		if (req.status != 200) {
			message = req.status + " - "
				+ vsb.K.EsisteinProblembeiderKommunikationzwischendemXMLHt;
		}
	}
	alert(message + "\n" + vsb.K.EsgibtkeinegueltigeSitzung + "\n\n "
		+ vsb.K.DieApplikationwirdinizialisieren);
	Abmeldung();
}

function Abmeldung() {
	var w = null;
	try {
		w = vsb.window.get_absolute_vater_window(window);
		if (w.name != "") {
			alert("Fehler nr: 69 bei Abmeldung(): window name: " + w.name);
			return;
		}
	} catch (e) {
		w = window;
	}
	try {
		w.vsb.window.closeAlleFenster();
		$.post("sessionbase-session_invalidate---.vsb_s", null, function () {
			w.location.href = w.vsb.s.system.CONTEXTPATH + '/index.jsp';
		});
	} catch (e) {
		alert(e.message);
		window.close();
	}
	w.location.href = w.vsb.s.system.CONTEXTPATH + '/index.jsp';
}

function WartenSie() {
	document.getElementById('warten').innerText = "Laden...";
	document.getElementById("wartenBilder").style.visibility = "visible";
	document.documentElement.style.cursor = 'wait';
	document.body.style.cursor = "wait";
	window.setTimeout("document.documentElement.style.cursor = 'auto';", 30000);
}
function WartenSieNichtMehr() {
	document.body.style.cursor = "auto";
	document.documentElement.style.cursor = 'auto';

	document.getElementById("wartenBilder").style.visibility = "hidden";
}
function WartenSieNichtMehrSofort() {
	try {
		WartenSieNichtMehr();
		document.getElementById('warten').innerHTML = "";
	} catch (e) {

		Beenden();
	}
}

function WartenSieMitZeit() {
	WartenSie();
	vsb.Anfang = new Date().getTime();
}

function WartenSieNichtMehrMitZeit() {
	window.clearTimeout(vsb.WartenSieNichtMehrMitZeit);
	WartenSieNichtMehr();
	var zeitJetzt = new Date().getTime();
	var zeitFormat = ((((zeitJetzt) - vsb.Anfang) / 1000).toFixed(2)) + " "
		+ vsb.K.Sekunden + ".";

	document.getElementById("warten").innerText = vsb.K.Ergebnisse + ": "
		+ zeitFormat;
	vsb.WartenSieNichtMehrMitZeit = window.setTimeout(
		"document.getElementById('warten').innerText = '';", 6000);
}

function V3_WartenSieNichtMehrMitZeit(Meldung) {
	window.clearTimeout(vsb.V3_WartenSieNichtMehrMitZeit);
	WartenSieNichtMehr();
	var zeitJetzt = new Date().getTime();
	var zeitFormat = ((((zeitJetzt) - vsb.Anfang) / 1000).toFixed(2)) + " "
		+ vsb.K.Sekunden + ".";

	document.getElementById("warten").innerText = Meldung + ". " + zeitFormat;
	vsb.V3_WartenSieNichtMehrMitZeit = window.setTimeout(
		"document.getElementById('warten').innerText = '';", 10000);
}

function WartenMeldungSteurung6000(Status, html_Meldung) {

	try {
		window.clearTimeout(vsb.WartenMeldungSteurung6000);
		var warten = document.getElementById("warten");
		warten.style.backgroundColor = "#fff";
		if (html_Meldung == null)
			html_Meldung = "";
		if (Status) {
			warten.style.color = "green";
			warten.innerHTML = "<img src='/vsbsmart_dienste/img/OK.png' width='14' height='14' />"
				+ html_Meldung;
		} else {
			warten.style.color = "red";
			warten.innerHTML = "<img src='/vsbsmart_dienste/img/Fehler.png' width='14' height='14' />"
				+ html_Meldung;
		}

		vsb.WartenMeldungSteurung6000 = window
			.setTimeout(
				"var warten = document.getElementById('warten'); warten.innerHTML = '' ; warten.style.color = '#fff'; warten.style.backgroundColor = ''   ",
				6000);
	} catch (e) {
		window.close();
	}
}

function getElementsByClass(searchClass, node, tag) {
	var classElements = new Array();
	if (node == null) {
		node = document;
	}
	if (tag == null) {
		tag = '*';
	}
	var els = node.getElementsByTagName(tag);
	var elsLen = els.length;
	var pattern = new RegExp('(^|\\s)' + searchClass + '(\\s|$)');
	for (var i = 0, j = 0; i < elsLen; i++) {
		if (pattern.test(els[i].className)) {
			classElements[j] = els[i];
			j++;
		}
	}
	return classElements;
}

function Nichts() {
}
function M(thisObj) {
	var thisObjS = thisObj.style;
	var AktbackgroundColor = thisObjS.backgroundColor;
	var Aktcolor = thisObjS.color;
	thisObjS.backgroundColor = "#809eba";
	thisObjS.color = "#fff";
	thisObj.onmouseout = function () {
		if (thisObjS.backgroundColor != "#ffefb9") {
			thisObjS.backgroundColor = AktbackgroundColor;
		}
		thisObjS.color = Aktcolor;
	};

}

function NurNummer(thisObj) {
	if (event.keyCode < 45 || event.keyCode > 57) {
		if (event.keyCode == 13) {
			if (thisObj.value == '') {
				event.returnValue = false;
			}
		} else {
			event.returnValue = false;
		}
	}
}

function setBenutzerParamDB(KEYN, KEYV, Context) {
	if (Context == null)
		Context = "";

	new vsb.Ajax(Context + "Allgemein.setBenutzerParam.vsb", "MODUL=" + KEYN
		+ "&TYPE=" + KEYN + "&SEKT=SteuerungBenutzerParamS&KEYN=" + KEYN
		+ "&KEYV=" + KEYV, function (data, req) {
		});
}

function EfectSlide(IDName, EinAus, callback) {

	if (EinAus) {
		$("#" + IDName).show("slide", {}, 200, callback);
	} else {
		$("#" + IDName).hide("slide", {}, 1000, callback);

	}
	// TourErstellen(thisObj, true);
}

function TasteIgnorieren(thisEvent) {
	if (thisEvent == null) {
		return false;
	}
	var keyCode = thisEvent.keyCode;
	if (keyCode == 40) {

		return true;
	}
	if (keyCode == 13) {

		return true;
	} else if (keyCode == 38) {

		return true;
	} else if (keyCode == 27) {

		return true;
	} else if (keyCode == 9 || (keyCode > 17 && keyCode < 41)) {
		return true;
	}
	return false;
}

function getAbsoluteElementPosition(thisObj) {
	return $(thisObj).offset();
}

function setAbsoluteElementPosition(setPosObj, suchePosObj, top, left) {
	var AbsoluteElementPosition = getAbsoluteElementPosition(suchePosObj);
	setPosObj.style.top = AbsoluteElementPosition.top + top;
	setPosObj.style.left = AbsoluteElementPosition.left + left;
}

var init_input_autocomplete = function (thisObj, url, param, callbackOnSelect) {
	thisObj.onmouseover = function () {
	};
	var cache = {};
	$(thisObj).autocomplete({
		minLength: 1,
		source: function (request, response) {
			var term = request.term;
			param.datum_01 = document.getElementById(param.datum01).value;
			if (term + param.datum_01 in cache) {
				response(cache[term + param.datum_01]);
				return;
			}
			param.term = term;
			new vsb.Ajax(url, param, function (data) {
				var data_A = data.split("\x01");
				cache[term + param.datum_01] = data_A;
				response(data_A);
			});
		},
		select: callbackOnSelect
	});
};

function init_input_autocomplete_local(thisObj, callbackOnSelect) {
	thisObj.onmouseover = function () {
	};
	var cache = {};
	$(thisObj).autocomplete({
		minLength: 0,
		source: function (request, response) {
			var term = request.term;
			// thisObj.name = document.getElementById(param.datum01).value;
			if (term + thisObj.name in cache) {
				response(cache[term + thisObj.name]);
				return;
			}
			// param.term = term;

			// var data_A = data.split("\x01");
			var array = eval(thisObj.data_a);

			cache[term + thisObj.name] = array;
			response(array);

		},
		select: function (event, ui) {
			var item = ui.item.value;
			var item_A = item.split("|");

			if (item_A.length > 1) {
				var tmp = thisObj.nextSibling.nextSibling.nextSibling;
				// alert(tmp.style.color);
				if (tmp) {
					tmp.innerHTML = $.trim(item_A[1]);
					ui.item.value = $.trim(item_A[0]);
				}
			}

			if (callbackOnSelect)
				callbackOnSelect();
			return true;

		}
	});
};

function init_input_autocompleteStandard(thisObj, url, param, callbackOnSelect) {

	thisObj.onmouseover = function () {
	};
	var cache = {};
	var thisObj_JQ = $(thisObj);
	thisObj_JQ.autocomplete({
		minLength: 1,
		source: function (request, response) {
			var term = request.term;
			if (term in cache) {
				response(cache[term]);
				return;
			}
			param.term = term;
			new vsb.Ajax(url, param, function (data) {
				var data_A = data.split("\x01");
				cache[term] = data_A;
				response(data_A);
			});

		},
		select: function (event, ui) {
			var item = ui.item.value;
			var item_A = item.split("|");

			if (item_A.length > 1) {
				var tmp = thisObj.nextSibling.nextSibling.nextSibling;

				if (tmp.style.color == "green") {
					tmp.innerHTML = $.trim(item_A[1]);
					ui.item.value = $.trim(item_A[0]);
				}
			}

			if (callbackOnSelect)
				callbackOnSelect();
			return true;

		}

	});
};

var removeElementsByTagName = function (nodeObj, TagName) {
	if (nodeObj == null)
		nodeObj = document;
	var thisObj = nodeObj.getElementsByTagName(TagName);
	var spansLen = thisObj.length;
	var tmp;
	for (var e = 0; e < spansLen; e++) {
		tmp = thisObj[0];
		tmp.parentNode.removeChild(tmp);
	}
};

var removeElementsByTagNameByClassName = function (nodeObj, TagName, className) {
	var thisObj = nodeObj.getElementsByTagName(TagName);
	var tmp;
	for (var e = 0; e < thisObj.length; e++) {
		tmp = thisObj[e];
		if (tmp.className == Aktion) {
			tmp.parentNode.removeChild(tmp);
			e--;
		}
	}
};

var removeinnerHTMLClassNameElement = function (className, nodeObj) {
	// alert(className)

	var len = nodeObj.childNodes.length;
	var tmp;
	for (var i = 0; i < len; i++) {
		tmp = nodeObj[i];
		if (tmp == null)
			continue;
		if (tmp.className == className) {
			alert(tmp.innerHTML);
			tmp.innerHTML = "";
		}

	}

};

function setElementBackgroundColor(thisObj, Color, Timeout) {
	if (typeof thisObj == "string")
		thisObj = document.getElementById(thisObj);
	if (thisObj == null)
		return false;
	var AktColor = thisObj.style.backgroundColor;
	thisObj.style.backgroundColor = Color;
	if (Timeout == null)
		Timeout = 2000;
	var w = window.setTimeout(function () {
		if (thisObj != null) {
			if (AktColor == null)
				AktColor = "";
			thisObj.style.backgroundColor = AktColor;
		}
	}, Timeout);
	return w;
}

vsb.vsbsmart_dienste = {};
vsb.vsbsmart_dienste.BenutzerStatusUeberpruefenInit = function () {
	new vsb.Ajax(
		vsb.s.system.CONTEXTPATH + "/IS_NACHRICHTEN_ON",
		null,
		function (data, textStatus) {

			if (data == "true") {
				vsb.vsbsmart_dienste.BenutzerStatusUeberpruefen();
				window
					.setInterval(
						"vsb.vsbsmart_dienste.BenutzerStatusUeberpruefen();",
						vsb.SESSIONGEPRUEFT_INTERVAL_SCHLEIFE_AUF_CLIENT_MS_LONG);
			}
		});
};

vsb.vsbsmart_dienste.BenutzerStatusUeberpruefen = function () {
	new vsb.Ajax(vsb.s.system.CONTEXTPATH + "/getNachricht", {
		Produkt: window.PRODUKT,
		s: window.B_IP,
		b: window.B_ID,
		p: window.B_PA
	}, function (data, textStatus) {

		if (data.length == 0) {
			// var dialogObj = $("#Nachricht");
			// dialogObj.dialog('close');
			var arrayWindow_Open = vsb.window.ArrayWindow_Open;
			for (var i = 0; i < arrayWindow_Open.length; i++) {
				try {
					var windowObj = arrayWindow_Open[i];
					if (!windowObj.name) {
						var result = arrayWindow_Open.splice(i, i);
						if (result.length == 0)
							break;
						continue;

					}
					if (windowObj.vsb.jquery.selectors.getElementById)
						windowObj.vsb.jquery.selectors.getElementById(
							"Nachricht").dialog('close');
				} catch (e) {
					continue;
				}
			}
			return false;
		}

		vsb.dom.createDialog("Nachricht", data, vsb.K.Nachricht, 800);

		// vsb.dom.createDialog("Nachricht", data, vsb.K.Nachricht, 800);

		var ArrayWindow_Open = vsb.window.ArrayWindow_Open;
		var windowObj;

		for (var i = 0; i < ArrayWindow_Open.length; i++) {
			try {
				windowObj = ArrayWindow_Open[i];
				if (!windowObj.name) {
					var result = ArrayWindow_Open.splice(i, i);
					if (result.length == 0)
						break;
					continue;

				}
				if (windowObj.vsb.dom.createDialog)
					windowObj.vsb.dom.createDialog("Nachricht", data,
						vsb.K.Nachricht, 800);
			} catch (e) {
				continue;
			}
		}
	});
	return true;
};
vsb.dom.createSelection = function (field, start, end) {
	if (field.createTextRange) {
		var selRange = field.createTextRange();
		selRange.collapse(true);
		selRange.moveStart('character', start);
		selRange.moveEnd('character', end);
		selRange.select();
	} else if (field.setSelectionRange) {
		field.setSelectionRange(start, end);
	} else if (field.selectionStart) {
		field.selectionStart = start;
		field.selectionEnd = end;
	}
	field.focus();
};

vsb.jquery.selectors.getElementById = function (IDText) {
	var thisObj = $("#" + IDText);
	return thisObj.html() == null ? null : thisObj;

};

vsb.window.get_absolute_vater_window = function (windowObj) {
	var tmp = windowObj.opener;
	if (tmp == null)
		return windowObj;
	var tmp2;
	try {
		while (tmp != null) {
			tmp2 = tmp.opener;
			if (tmp2 == null)
				return tmp;
			tmp = tmp2;
		}
	} catch (e) {
		return tmp;
	}
	return tmp;
};

vsb.dom.createDialog = function (dialogIDText, html, title, width, max_height,
	position, MussNurEinmalPropertiesSetzte) {
	var jquery_getElementById = vsb.jquery.selectors.getElementById;
	var dialogObj = jquery_getElementById(dialogIDText);





	if (dialogObj == null) {
		var div = document.createElement("div");
		div.setAttribute("id", dialogIDText);
		// div.style.textAlign = "center";
		// div.style.display = "inline";

		document.getElementsByTagName("BODY")[0].appendChild(div);
		dialogObj = jquery_getElementById(dialogIDText);


		if (position == null) {


			position = {
				// my: 'center top',
				at: 'center top+150',
				of: document.body
			}

		}


		dialogObj.dialog({
			title: title,
			width: width,

			position: position
		});
		dialogObj.html(html);

		if (max_height != null) {
			window.setTimeout(function () {
				var height = dialogObj.height();
				if (height > max_height)
					dialogObj.dialog("option", "height", max_height);

			}, 400);
		}
		dialogObj.dialog("moveToTop");
		return dialogObj;
	}

	dialogObj.html(html);
	if (max_height != null) {
		window.setTimeout(function () {

			var height = dialogObj.height();

			if (height > max_height)
				dialogObj.dialog("option", "height", max_height);

		}, 300);
	}

	if (MussNurEinmalPropertiesSetzte) {
		dialogObj.dialog("open");
		dialogObj.dialog("moveToTop");
		dialogObj.dialog("option", "title", title);
		return dialogObj;
	}

	if (position) {
		dialogObj.dialog({
			title: title,
			position: position,
		});
		dialogObj.dialog("moveToTop");

		return dialogObj;
	}

	dialogObj.dialog({
		title: title,
	});

	dialogObj.dialog("moveToTop");
	return dialogObj;

};

vsb.dom.createDialog_2 = function (dialogIDText, html,
	MussImmerPropertiesSetzte, propertiesObj) {
	var jquery_getElementById = vsb.jquery.selectors.getElementById;
	var dialogObj = jquery_getElementById(dialogIDText);
	if (dialogObj == null) {
		var div = document.createElement("div");
		div.setAttribute("id", dialogIDText);
		document.getElementsByTagName("BODY")[0].appendChild(div);
		dialogObj = jquery_getElementById(dialogIDText);
		// if (dialogObj == null){alert(75858);}
		dialogObj.html(html);
		dialogObj.dialog(propertiesObj);
		dialogObj.dialog("moveToTop");
		//		dialogObj.siblings('div.ui-dialog-titlebar').addClass("bg-info");
		dialogObj.siblings('div.ui-dialog-titlebar').css("background", "#428bca");
		dialogObj.siblings('div.ui-dialog-titlebar').css("color", "#fff");
		return dialogObj;
	}
	if (MussImmerPropertiesSetzte) {
		dialogObj.html(html);
		dialogObj.dialog(propertiesObj);
		dialogObj.dialog("moveToTop");
		dialogObj.siblings('div.ui-dialog-titlebar').css("background", "#428bca");
		dialogObj.siblings('div.ui-dialog-titlebar').css("color", "#fff");
		return dialogObj;
	} else {
		dialogObj.html(html);
		dialogObj.dialog("open");
		dialogObj.dialog("moveToTop");
		dialogObj.siblings('div.ui-dialog-titlebar').css("background", "#428bca");
		dialogObj.siblings('div.ui-dialog-titlebar').css("color", "#fff");
		return dialogObj;
	}

	return dialogObj;
};

vsb.window.set_onbeforeunload = function (url, KEYN) {

	window.onbeforeunload = function () {
		var w = $(window);
		// var KEYV = window.screenTop + ";" + window.screenLeft + ";"+
		// w.height()+";"+w.width();
		var X = window.screenLeft;
		var Y = window.screenTop;
		if (X == undefined) {
			X = window.screenX;
			Y = window.screenY;

		}
		if (X == undefined) {
			alert("fenster undefined refnr :SY_34345");
			return;
		}
		$.get(url, {
			STAT: 2,
			KEYN: KEYN,
			KEYV: Y + ";" + X + ";"
				+ w.height() + ";" + w.width()
		}, null);
	};
};

vsb.table.SortTable = function (thisObj, iCol, sDataType) {
	var oTHead = thisObj.parentNode.parentNode;
	var oTBody = oTHead.nextSibling;
	var colDataRows = oTBody.rows;
	var th = oTHead.firstChild;
	var thLen = th.childNodes.length;
	var aTRs = new Array;

	for (var i = 0; i < colDataRows.length; i++) {
		aTRs[i] = colDataRows[i];
	}
	// alert(th.childNodes[iCol].childNodes[1].nodeName);
	if (oTHead.sortCol == iCol) {
		// alert(th.childNodes[iCol].childNodes[1].src);

		if (th.childNodes[iCol].firstChild.src
			.lastIndexOf("/vsbsmart_dienste/img/table/sort_desc.gif") != -1) {
			for (i = 0; i < thLen; i++) {

				th.childNodes[i].firstChild.src = "/vsbsmart_dienste/img/allgemein/s.gif";
			}
			th.childNodes[iCol].firstChild.src = "/vsbsmart_dienste/img/table/sort_asc.gif";
		} else {

			for (i = 0; i < thLen; i++) {
				th.childNodes[i].firstChild.src = "/vsbsmart_dienste/img/allgemein/s.gif";
			}
			th.childNodes[iCol].firstChild.src = "/vsbsmart_dienste/img/table/sort_desc.gif";
		}

		aTRs.reverse();

	}

	else {
		for (i = 0; i < thLen; i++) {
			th.childNodes[i].firstChild.src = "/vsbsmart_dienste/img/allgemein/s.gif";
		}
		th.childNodes[iCol].firstChild.src = "/vsbsmart_dienste/img/table/sort_asc.gif";
		aTRs.sort(vsb.table.SortTablegenerateCompareTRs(iCol, sDataType));
	}

	var oFragment = document.createDocumentFragment();
	for (i = 0; i < aTRs.length; i++)
		oFragment.appendChild(aTRs[i]);

	oTBody.appendChild(oFragment);
	oTHead.sortCol = iCol;
};

vsb.table.SortTablegenerateCompareTRs = function (iCol, sDataType) {
	return function compareTRs(oTR1, oTR2) {
		var vValue1 = vsb.table.SortTableConvert(oTR1.cells[iCol].innerText,
			sDataType);
		var vValue2 = vsb.table.SortTableConvert(oTR2.cells[iCol].innerText,
			sDataType);

		if (vValue1 < vValue2) {
			return -1;
		} else if (vValue1 > vValue2) {
			return 1;
		} else {
			return 0;
		}
	};
};

vsb.table.SortTableConvert = function convert(sValue, sDataType) {
	switch (sDataType) {
		case "S":
			return sValue;
		case "D":
			return new Date(sValue.substring(6, 10), parseInt(sValue.substring(
				3, 5) - 1), sValue.substring(0, 2), sValue
					.substring(11, 13), sValue.substring(14, 16));
		case "I":
			return parseInt(sValue);
		case "F":
			return parseFloat(sValue);
		default:
			return sValue.toString();
	}
};

vsb.table.SortTableFilterAnzeigenStandard = function (thisObj_Container) {
	var Buffer = '';
	var filter = vsb.tools.getElementsByTagName(thisObj_Container, "INPUT",
		"text");
	var Title = null;

	for (var i = 0; i < filter.length; i++) {
		var value = filter[i].value;
		if (value == "")
			continue;

		var td = filter[i].parentNode;
		var cellIndex = td.cellIndex;

		if (td.nodeName == "TD")
			Title = td.parentNode.previousSibling.childNodes[cellIndex].innerText;
		else
			Title = filter[i].parentNode.innerText;

		if (value.charAt(value.length - 1) == " " || value.charAt(0) == " ") {
			Buffer += Title + ':\t\t"' + value
				+ '"_______________________________' + vsb.K.Achtung
				+ ' Blanks!!!\n';
			continue;
		}
		var Len = Title.length;
		if (Len < 7)
			Buffer += Title + ':\t\t\t\t"' + value + '"\n';
		else if (Len < 15)
			Buffer += Title + ':\t\t\t"' + value + '"\n';
		else if (Len < 22)
			Buffer += Title + ':\t\t"' + value + '"\n';
		else if (Len < 29)
			Buffer += Title + ':\t"' + value + '"\n';
		else
			Buffer += Title + ': "' + value + '"\n';

	}
	if (Title == null)
		alert("Keine Filter vorhanden");
	else

		alert(Buffer);
};

vsb.table.FilterTable = function (thisObj) {

	if (TasteIgnorieren(event))
		return false;
	window.clearTimeout(vsb.AktObj);
	vsb.AktObj = window.setTimeout(function () {
		vsb.table.FilterTable0(thisObj);
	}, 800);
	return true;
};

vsb.table.FilterTable0 = function (thisObj) {

	if (typeof thisObj == "string")
		thisObj = document.getElementById(thisObj);
	else
		thisObj = vsb.tools.ParentNode_NodeName(thisObj, "TABLE");

	var tbody = thisObj.childNodes[1];
	var rows = tbody.rows;
	var tbodyLen = rows.length;

	var thead = thisObj.firstChild;
	var theadLen = thead.childNodes[1].cells.length;
	var Inx_A = new Array();
	var Val_A = new Array();
	for (var a = 0; a < theadLen; a++) {
		// alert(thead.childNodes[1].childNodes[i].firstChild.value)
		var value = thead.childNodes[1].childNodes[a].firstChild.value
			.toLowerCase();
		if (value == "")
			continue;
		Inx_A.push(a);
		Val_A.push(value);
	}
	var Inx_ALen = Inx_A.length;
	var G = true;
	for (var u = 0; u < tbodyLen; u++) {
		for (var i = 0; i < Inx_ALen; i++) {
			if (rows[u].childNodes[Inx_A[i]].innerText.toLowerCase().indexOf(
				Val_A[i]) == -1) {
				rows[u].style.display = "none";
				G = false;
				break;
			}
		}
		if (G) {
			rows[u].style.display = "";
		} else
			G = true;
	}
};

vsb.table.multiselect2 = function (TR, Status) {
	var tmp;
	if (Status != null) {
		TR.setAttribute("status", Status);
	}
	var arraymultiselect2 = vsb.cache.arraymultiselect2;
	if (arraymultiselect2 == null) {
		arraymultiselect2 = [];
		vsb.cache.arraymultiselect2 = arraymultiselect2;

	}
	if (1 == TR.getAttribute("status")) {

		tmp = vsb.lang.Arrays.getIndexObject(arraymultiselect2, TR
			.getAttribute("key_"));
		if (tmp != -1) {
			arraymultiselect2.splice(tmp, 1);

		}

		TR.setAttribute("status", 0);
		TR.style.backgroundColor = "";
	} else {
		tmp = vsb.lang.Arrays.getIndexObject(arraymultiselect2, TR
			.getAttribute("key_"));

		if (tmp == -1) {
			arraymultiselect2.push(TR.getAttribute("key_"));
			TR.setAttribute("status", 1);
			TR.style.backgroundColor = "#c2d0da";
		}

	}
};

vsb.table.multiselect2_update = function (table, arraymultiselect2) {
	var rows = table.rows;
	var tmp;
	for (var i = 0; i < rows.length; i++) {
		tmp = rows[i];
		if (vsb.table.multiselect2_isSelect(tmp.getAttribute("key_"),
			arraymultiselect2)) {
			tmp.style.backgroundColor = "#c2d0da";
			tmp.setAttribute("status", 1);
		}
	}

};

vsb.table.multiselect2_isSelect = function (object, arraymultiselect2) {
	for (var i = 0; i < arraymultiselect2.length; i++) {
		var tmp = arraymultiselect2[i];
		if (object == tmp)
			return true;
	}
	return false;
};

vsb.lang.Arrays.getIndexObject = function (array, object) {

	for (var int = 0; int < array.length; int++) {
		if (array[int] == object)
			return int;
	}
	return -1;
};

vsb.tools.NextSibling_NodeName = function (thisObj, NodeName) {
	var tmp = thisObj;
	while (tmp = tmp.nextSibling) {
		if (tmp.nodeName == NodeName)
			return tmp;
	}
	alert("vsb.tools.NextNodeNameTable  == null: param: thisObj="
		+ thisObj.nodeName + ". nodeName:  " + NodeName);
	return null;
};

vsb.tools.ParentNode_NodeName = function (thisObj, NodeName) {
	var tmp = thisObj;
	while (tmp = tmp.parentNode) {
		if (tmp.nodeName == NodeName)
			return tmp;
	}
	alert("vsb.tools.ParentNode_NodeName  == null. param: thisObj="
		+ thisObj.nodeName + ". nodeName:  " + NodeName);
	return null;
};

vsb.dom.suche_object_tagname = function (thisObj, tagname) {
	var tmp = thisObj;
	while (tmp = tmp.parentNode) {
		if (tmp.nodeName == tagname) {// div
			return tmp;
		}
	}
	alert("vsb.dom.suche_tagname_divcontainer  == null. param: thisObj="
		+ thisObj.nodeName + ". nodeName:  " + tagname);
	return null;
};

vsb.dom.suche_tagname_divcontainer = function (thisObj, tagname) {
	var tmp = thisObj;
	while (tmp = tmp.parentNode) {
		if (tmp.nodeName == "DIV") {// div
			return tmp.getElementsByTagName(tagname);
		}
	}
	alert("vsb.dom.suche_tagname_divcontainer  == null. param: thisObj="
		+ thisObj.nodeName + ". nodeName:  " + tagname);
	return null;
};

vsb.html.select.Get_optionen_split1 = function (SelectObj, url, param) {
	SelectObj.onmouseover = function () {
	};
	new vsb.Ajax(url, param, function (data, req) {
		if (data == "")
			return;
		var array = data.split("\x01");
		array.sort();
		vsb.html.select.Set_optionen_1spalte(SelectObj, array);
	});

};

vsb.html.select.Get_optionen_split1_ohneSortierung = function (SelectObj, url,
	param, callback) {

	new vsb.Ajax(url, param, function (data, req) {
		if (data == "")
			return;
		var array = data.split("\x01");

		vsb.html.select.Set_optionen_1spalte(SelectObj, array);
		if (callback)
			callback();
	});
	SelectObj.onmouseover = function () {
	};
};

vsb.html.select.Set_optionen_1spalte = function (SelectObj, neuOptionenArray) {

	var options = SelectObj.options;
	var selectedIndex = SelectObj.selectedIndex;
	var Value = options[selectedIndex].value;
	var Text = options[selectedIndex].text;
	options.length = 1;

	var oOption;
	for (var i = 0; i < neuOptionenArray.length; i++) {
		oOption = document.createElement('OPTION');
		SelectObj.options.add(oOption);
		oOption.innerHTML = neuOptionenArray[i];
		}

	if (Value != "") {

		oOption = document.createElement('OPTION');
		SelectObj.options.add(oOption);
		oOption.innerText = Text;
		oOption.value = Value;
		SelectObj.selectedIndex = SelectObj.length - 1;
		return;
	}

};

vsb.html.select.Get_optionen = function (SelectObj, url, param) {
	new vsb.Ajax(url, param, function (data, req) {

		alert(data);
		var array = eval(data);
		array.sort();
		vsb.html.select.Set_optionen_value_text(SelectObj, array);
	});
	SelectObj.onmouseover = function () {
	};
};

vsb.html.select.Get_optionen_ohneSortierung = function (SelectObj, url, param,
	callback) {

	new vsb.Ajax(url, param, function (data, req) {
		var array = eval(data);
		vsb.html.select.Set_optionen_value_text(SelectObj, array);
		if (callback)
			callback();
	});
	SelectObj.onmouseover = function () {
	};
};

vsb.html.select.Set_optionen_value_text = function (SelectObj, neuOptionenArray) {
	var tmp;
	var options = SelectObj.options;
	var selectedIndex = SelectObj.selectedIndex;
	var Value = options[selectedIndex].value;
	var Text = options[selectedIndex].text;
	options.length = 1;

	var oOption;
	for (var i = 0; i < neuOptionenArray.length; i++) {
		tmp = neuOptionenArray[i];
		oOption = document.createElement('OPTION');
		SelectObj.options.add(oOption);
		oOption.innerHTML = tmp[0];
		oOption.value = tmp[1];

	}
	if (Value != "") {

		oOption = document.createElement('OPTION');
		SelectObj.options.add(oOption);
		oOption.innerText = Text;
		oOption.value = Value;

		SelectObj.selectedIndex = SelectObj.length - 1;
		return;
	}

};

vsb.html.select.Set_optionenMitGrupierung = function (SelectObj, neuOptionenArray) {
	var tmp, textGroup;
	var options = SelectObj.options;
	options.length = 0;
	var oOption;
	for (var i = 0; i < neuOptionenArray.length; i++) {
		tmp = neuOptionenArray[i];
		textGroup = tmp[2];
		if (textGroup != "") {
			optgroup = document.createElement('OPTGROUP');
			optgroup.label = textGroup;
			SelectObj.appendChild(optgroup);

		}
		oOption = document.createElement('OPTION');
		SelectObj.options.add(oOption);
		oOption.innerHTML = tmp[1];
		oOption.value = tmp[0];
	}
};
vsb.html.select.add_optionen = function (SelectObj, neuOptionenArray) {
	var tmp;
	var options = SelectObj.options;
	var oOption;
	for (var i = 0; i < neuOptionenArray.length; i++) {
		tmp = neuOptionenArray[i];
		oOption = document.createElement('OPTION');
		options.add(oOption);
		oOption.innerHTML = tmp[0];
		oOption.value = tmp[1];
	}
};

vsb.html.select.add_optionen_nur_text = function (SelectObj, neuOptionenArray) {
	// var tmp;
	var options = SelectObj.options;
	var oOption;
	for (var i = 0; i < neuOptionenArray.length; i++) {
		oOption = document.createElement('OPTION');
		options.add(oOption);
		oOption.innerHTML = neuOptionenArray[i];
	}
};

vsb.html.select.fuellen_options_elements = function (select,
	string_split1_split2) {
	var tmp;
	if (string_split1_split2 == "")
		return select;
	var options = select.options;
	var oOption;
	var neuOptionenArray = string_split1_split2.split("\x01");
	for (var i = 0; i < neuOptionenArray.length; i++) {
		tmp = neuOptionenArray[i].split("\x02");;
		oOption = document.createElement('OPTION');
		options.add(oOption);
		oOption.innerHTML = tmp[1];
		oOption.value = tmp[0];
	}
	return select;
};

vsb.tools.getElementsByTagName = function (thisObj, TagName, type) {
	if (type == null)
		return thisObj.getElementsByTagName(TagName);
	else {
		var tmp = [];
		var array = thisObj.getElementsByTagName(TagName);
		for (var i = 0; i < array.length; i++) {
			if (array[i].type == type)
				tmp.push(array[i]);
		};
		return tmp;
	}
};

vsb.dialoge.SetTextValue = function (textValue, SuchethisObjName, SucheTagName,
	Suchetype) {
	var tmp;
	var array = document.getElementById(SuchethisObjName).getElementsByTagName(
		SucheTagName);
	for (var i = 0; i < array.length; i++) {
		tmp = array[i];
		if (tmp.type == "text") {
			tmp.value = textValue;
		} else if (tmp.innerHTML) {
			tmp.innerHTML = textValue;
		}
	};
};

String.prototype.replaceAll = function (stringToFind, stringToReplace) {
	var temp = this;
	var index = temp.indexOf(stringToFind);
	while (index != -1) {
		temp = temp.replace(stringToFind, stringToReplace);
		index = temp.indexOf(stringToFind);
	}
	return temp;
};


String.prototype.replaceAt = function (index, char) { return this.substr(0, index) + char + this.substr(index + char.length); }

if (typeof String.prototype.startsWith != 'function') {
	String.prototype.startsWith = function (str) {
		return this.slice(0, str.length) == str;
	};
}

function animate(thisObj, geschwindigkeit, color, backgroundColor) {
	try {
		$(thisObj).animate({
			backgroundColor: backgroundColor,
			color: color
		}, geschwindigkeit);
	} catch (e) {
	}
};

vsb.effect.animate_standard_01 = function (thisObj, backgroundColor, backgroundColor_ende, color_ende) {
	var g = 1000, jqueryObj;
	if (backgroundColor == null)
		backgroundColor = "#E0F8E0";
	try {
		jqueryObj = $(thisObj);
		jqueryObj.animate({
			backgroundColor: backgroundColor,
			color: "green"
		}, g);

		if (backgroundColor_ende == null)
			backgroundColor_ende = "#fff";

		if (color_ende == null)
			color_ende = "black";

		window.setTimeout(function () {
			try {
				jqueryObj.animate({
					backgroundColor: backgroundColor_ende,
					color: color_ende
				}, g);
			} catch (e) {
			}
		}, g);
	} catch (e) {
	}
};

vsb.effect.animate = function (thisObj, style_properties_start_obj,
	style_properties_ende_obj) {
	var g = 500, jqueryObj;
	jqueryObj = $(thisObj);
	jqueryObj.animate(style_properties_start_obj, g);
	window.setTimeout(function () {
		jqueryObj.animate(style_properties_ende_obj, g);
	}, g);

};

vsb.effect.onfocus_onblur_input_value_title = function (thisObj) {
	HFocus(thisObj);
	if (thisObj.alt == '') {
		thisObj.alt = '1';
		thisObj.value = '';
		thisObj.style.fontStyle = "normal";
	}
	if (!thisObj.onblur) {
		thisObj.onblur = function () {
			HNFocus(thisObj);
			if (thisObj.value == "") {
				thisObj.alt = '';
				thisObj.value = thisObj.title;
				thisObj.style.fontStyle = "italic";
			}
		};
	}
};


vsb.dialoge.konstanteverwalten = {};



vsb.dialoge.konstanteverwalten.Dialog = function (text) {
	if (!confirm(text))
		return;
	post_04("de/vsb/baseweb/allgemein/KonstanteVerwaltenB", {
		m: "smartEingang_Dialog",
		v: "konstanteVerwalten.jsp"
	}, function (data, status) {
		if (data.length == 0) {
			return false;
		}
		dialogObj = vsb.dom.createDialog_2("konstanteverwalten", data, true, {
			title: vsb
				.getK("Konstantenverwalten"),
			resizable: true,
			width: 900,
			height: 700,
			modal: true,
			close: function () {

				location.reload();
			},
			buttons: {
				Cancel: function () {

					dialogObj.dialog("close");
				}
			}
		});

	});

};

vsb.tools.thisOpenWidth = function (thisObj, Nummerpx) {

	if (thisObj.style.width == Nummerpx) {
		return;
	}
	if (thisObj.isOpen) {
		thisObj.style.width = Nummerpx;
		thisObj.isOpen = false;
		return;
	}

	thisObj.isOpen = true;
};



vsb.window.open = function (paht, id) {
	location.href = paht;
};

vsb.window.get_fenster_absolute_vater = function (name) {
	var ArrayWindow_Open = vsb.window.get_absolute_vater_window(window).vsb.window.ArrayWindow_Open;
	var tmp;
	for (var i = 0; i < ArrayWindow_Open.length; i++) {
		tmp = ArrayWindow_Open[i];
		if (tmp == null || tmp == undefined || tmp.closed || tmp.name != name) {
			continue;
		}
		return tmp;
	}
	return null;
};

vsb.vsbsmart_dienste.vsbsmart_dienste_delete_nachrich = function (WEBPROD,
	WEBMODUL, WEBOWNR, WEBTYPE, WEBSEKT, WEBKEYN) {
	new vsb.Ajax(vsb.s.system.CONTEXTPATH + "/DeleteNachricht", {
		WEBPROD: WEBPROD,
		WEBMODUL: WEBMODUL,
		WEBOWNR: WEBOWNR,
		WEBTYPE: WEBTYPE,
		WEBSEKT: WEBSEKT,
		WEBKEYN: WEBKEYN,
		Produkt: window.PRODUKT,
		s: window.B_IP,
		b: window.B_ID,
		p: window.B_PA
	}, function (data, textStatus) {
		var dialogObj = $("#Nachricht");
		dialogObj.dialog('close');
		if (data.length == 0) {
			vsb.window.get_absolute_vater_window(window).vsb.vsbsmart_dienste
				.BenutzerStatusUeberpruefen();
			// vsb.vsbsmart_dienste.BenutzerStatusUeberpruefen();

		}
	}

	);
};



vsb.dialoge.close = function (Name) {
	$("#" + Name).dialog('close');
};

vsb.getK = function (name) {
	var value = vsb.K[name];
	if (value == undefined)
		return name + "_";
	else
		return value;

};

vsb.table.resetForm = function (thisObj) {
};

vsb.vsbsmart_dienste.Feedback = function () {
	new vsb.Ajax(vsb.s.system.CONTEXTPATH + "/e_mails/eMailSendenNurForm.jsp",
		null, function (data, textStatus) {
			vsb.dom.createDialog("Feedback", data, "Feedback", 550, null,
				"top");
			// dialogObj.dialog( "option", "position", "top" );

		});
};

try {
	$.widget("ui.timespinner", $.ui.spinner, {
		options: {
			// seconds
			step: 60 * 1000,
			// hours
			page: 60
		},

		_parse: function (value) {
			if (typeof value === "string") {
				// already a timestamp
				if (Number(value) == value) {
					return Number(value);
				}

				return +Globalize.parseDate(value);
			}
			return value;
		},

		_format: function (value) {
			return Globalize.format(new Date(value), "T");
		}
	});

} catch (e) {
};

vsb.effect.selectedObj = function (thisObj) {
	var objStyle = thisObj.style;
	var original = objStyle.backgroundColor;
	var originalColor = objStyle.color;
	objStyle.color = "white";
	objStyle.backgroundColor = "navy";
	if (thisObj.onmouseout == null)
		thisObj.onmouseout = function () {
			objStyle.backgroundColor = original;
			objStyle.color = originalColor;
		};
};

function tr_context_menue_00(thisObj, url, methode_id, callback, clientX,
	clientY) {
	var tmp = vsb.cache.vsb_table_Akt_CMLinks_HTML_A;
	if (tmp == null)
		tmp = vsb.cache.vsb_table_Akt_CMLinks_HTML_A = [];
	tmp = tmp[methode_id];
	if (tmp != null) {
		callback(tmp, thisObj, clientX, clientY);
		return;
	}
	$.post(url, {
		m: methode_id
	}, function (data, status) {
		vsb.cache.vsb_table_Akt_CMLinks_HTML_A[methode_id] = data;


		callback(data, thisObj, clientX, clientY);
	});

}

function tr_context_menue_erstellung(data, thisObj, clientX, clientY) {

	var menuObj = vsb.jquery.selectors.getElementById("menu");
	if (menuObj == null) {
		menuObj = $("<ul>", {
			id: "menu"
		});
		$("body").append(menuObj);
	} else {
		if (menuObj.html() != "") {
			try {
				menuObj.menu("destroy");
			} catch (e) {
			}
			tr_context_menue_destroy_farbe();
		}
	}
	menuObj.html(data);
	if (clientY == null) {
		var p = getAbsoluteElementPosition(thisObj);
		clientX = p.left - document.documentElement.scrollLeft;
		clientY = p.top + 20 - document.documentElement.scrollTop;
	}
	menuObj.css({
		zIndex: 999999,
		position: 'fixed',
		display: 'inline',
		left: clientX,
		top: clientY,
		display: 'none'
	});
	menuObj.menu();
	menuObj.show("slide", {
		direction: "up"
	}, 400);
	window.setTimeout(function () {
		menuObj.css({
			left: clientX,
			top: clientY
		});
	}, 800);
	if (thisObj != null) {
		try {
			var thisobj_jquery = $(thisObj)
			vsb.menue_aktuelle_selected_obj = thisobj_jquery
			thisobj_jquery.addClass("menu_selected_obj");
		} catch (e) {
			vsb.menue_aktuelle_selected_obj = null;
		}
	} else
		vsb.menue_aktuelle_selected_obj = null;
};

function tr_context_menue_destroy() {

	var menuObj = $("#menu");
	if (menuObj.html() == "") {
		tr_context_menue_destroy_farbe();
		return false;
	}
	tr_context_menue_destroy_farbe();

	menuObj.hide("slide", {
		direction: "up"
	}, 700, function () {
		menuObj.menu("destroy");
		menuObj.html('');
	});
}


function tr_context_menue_destroy_farbe() {
	if (vsb.menue_aktuelle_selected_obj) {
		try {
			vsb.menue_aktuelle_selected_obj.removeClass("menu_selected_obj");
		} catch (e) {
			alert(e.message);
		}
	}
	vsb.menue_aktuelle_selected_obj = null;
}

function exe_externe_program(url, id) {

	w = window.open(url, '_blank');
	if (w)
		w.focus();
}

function exe_programm_location_href(url, id) {
	location.href = url;
}


function exe_programm_load_include(url, view) {
	//alert(url)
	$("#Container01").load(url);
	return;
}


var berechtigungslevel = localStorage.getItem('ng2-webstorage|berechtigungslevel');
if (berechtigungslevel == null)
vsb.berechtigungslevel = 2;
else if (berechtigungslevel.charAt(0) == '"')
vsb.berechtigungslevel = (berechtigungslevel).substring(1, (berechtigungslevel).length - 1);


function post_04(class_, param_obj, callback) {

	var auth_token = localStorage.getItem('ng2-webstorage|yms_authtoken');
	if ((auth_token.charAt(0)) == '"') {
		auth_token = (auth_token).substring(1, (auth_token).length - 1);
	}

	if (typeof param_obj === "string") {
		param_obj += ("&c=" + class_ + "&auth_token=" + auth_token)

	} else {
		param_obj.c = class_;
		param_obj.auth_token = auth_token;
	}


	console.info(param_obj);

	$.post(vsb.s.system.CONTEXTPATH + "/" + class_.replaceAll("/", ".")
		+ ".vsb8", param_obj, callback);
};


function all_1_callback(data, thisObj, status) {
	thisObj.disabled = false;
	if (data == "") {
		vsb.effect.animate_standard_01(thisObj, "green");
	} else {
		vsb.effect.animate_standard_01(thisObj, "red");

		var dialogObj = null;
		dialogObj = vsb.dom.createDialog_2("standard", data, true, {
			title: vsb.K.Warnung,
			resizable: false,
			width: 600,
			modal: true,
			buttons: {
				Cancel: function () {
					dialogObj.dialog("close");
				}
			}
		});
	}
}

function get_put_paramobj(form_html_element_id_jquery_string, paramObj) {
	var form = $(form_html_element_id_jquery_string);
	var disabled = form.find(':input:disabled').removeAttr('disabled');
	var a = form.serializeArray();
	disabled.attr('disabled', 'disabled');
	var t;
	for (var i = 0; i < a.length; i++) {
		t = a[i];
		paramObj[t.name] = t.value;
	}
	return paramObj;
}

{

	function i0010_autocomplete(thisObj, ParamObj, callback) {// init_inputs_dialog
		// var index = thisObj.getAttribute("base_igrup");
		// var jclass = thisObj.getAttribute("jclass");

		if (ParamObj == null)
			ParamObj = {};
		ParamObj.jclass = thisObj.getAttribute("jclass");
		ParamObj.index = thisObj.getAttribute("base_igrup");
		ParamObj.param = thisObj.getAttribute("param");
		ParamObj.m = "i0010_autocomplete";

		init_input_autocompleteStandard(thisObj, vsb.s.system.CONTEXTPATH
			+ "/de/vsb/baseweb/view/form/InputAutocomplete.vsb4", ParamObj,
			callback);

	};

	function i0020_autocomplete(thisObj, ParamObj, callback) {// init_inputs_dialog
		if (ParamObj == null)
			ParamObj = {};
		else {

		}
		ParamObj.sql = thisObj.getAttribute("smart_sql");
		ParamObj.param = thisObj.getAttribute("param");
		ParamObj.m = "i0010_autocomplete";

		init_input_autocompleteStandard(
			thisObj,
			vsb.s.system.CONTEXTPATH
			+ "/de/vsb/baseweb/view/form/InputAutocomplete_spezificheLogik_1Felder.vsb4",
			ParamObj, callback);
	};

	var i0030_autocomplete = function (thisObj, serverObj, callback_optional) {// init_inputs_dialog
		init_input_autocompleteStandard_multiple_03(
			thisObj,
			vsb.s.system.CONTEXTPATH
			+ "/de/vsb/baseweb/view/form/InputAutocompleteMulti.vsb4",
			serverObj, callback_optional);

	};

	var i0040_autocomplete = function (thisObj, serverObj, callback_optional) {// init_inputs_dialog

		init_input_autocompleteStandard_multiple_03(thisObj,
			vsb.s.system.CONTEXTPATH + "/" + thisObj.getAttribute("jclass")
			+ ".vsb4", serverObj, callback_optional);

	};

	function smar_auto_comp_stan_0000(event, ui) {
		var inputsArray = vsb.smar_auto_comp_stan_0000_inputsArray;
		var item = vsb.smar_auto_comp_stan_0000_thisObj.value;
		// alert(vsb.smar_auto_comp_stan_0000_Value==vsb.smar_auto_comp_stan_0000_thisObj.value)
		if (vsb.smar_auto_comp_stan_0000_Value == vsb.smar_auto_comp_stan_0000_thisObj.value)
			return false;

		var item_A = item.split("|");

		if (inputsArray.length <= item_A.length) {
			for (var i = 0; i < inputsArray.length; i++) {
				var tmpObj = inputsArray[i];
				tmpObj.value = $.trim(item_A[i]);
				// alert(tmpObj.value)
				if (tmpObj.onchange) {
					tmpObj.onchange();
				} else {

					vsb.effect.animate_standard_01(tmpObj, '#c2d0da');
				}
			}
		} else {
			for (var i = 0; i < inputsArray.length; i++) {
				var tmpObj = inputsArray[i];
				if (item_A[i] != null) {
					tmpObj.value = $.trim(item_A[i]);
					if (tmpObj.onchange) {
						tmpObj.onchange();
					} else {
						vsb.effect.animate_standard_01(tmpObj, '#c2d0da');
					}
				} else
					vsb.effect.animate_standard_01(tmpObj, "red");
			}
		}
		return false;
	}

	function init_input_autocompleteStandard_multiple_03(thisObj, url, serverObj, callback_optional) {
		thisObj.onmouseover = Nichts;
		thisObj.onfocus = Nichts;
		var cache = {};
		var thisObj_JQ = $(thisObj);

		// alert(thisObj.value)

		thisObj_JQ
			.autocomplete({
				minLength: 1,
				// delay : 2000,
				source: function (request, response) {

					if (serverObj == null)
						serverObj = {};
					var term = request.term;
					serverObj.term = term;

					serverObj.index = thisObj.getAttribute("p");
					serverObj.jclass = thisObj.getAttribute("jclass");
					serverObj.m = thisObj.getAttribute("m");
					var inputsArray = dialog_get_Array_Inputs03(thisObj,
						serverObj);
					vsb.smar_auto_comp_stan_0000_inputsArray = inputsArray
					vsb.smar_auto_comp_stan_0000_thisObj = thisObj
					vsb.smar_auto_comp_stan_0000_Value = thisObj.value;

					new vsb.Ajax(url, serverObj, function (data) {
						var data_A = data.split("\x01");
						// cache[term] = data_A;
						response(data_A);
					});

				}
			});

		if (callback_optional == null)
			callback_optional = smar_auto_comp_stan_0000;

		thisObj_JQ.on("autocompleteclose", callback_optional);
	};



	function dialog_get_Array_Inputs03(thisObj, serverObj) {
		var base_igrup = thisObj.getAttribute("base_igrup");
		serverObj.felder = base_igrup;

		// alert(serverObj.felder);
		base_igrup = base_igrup.split(",");

		var indexgrupcol = thisObj.getAttribute("indexgrupcol").split(",");
		var len_indexgrupcol = indexgrupcol.length;
		var param = [];
		var INPUT = vsb.dom.suche_tagname_divcontainer(thisObj, "INPUT");

		var tmp_type;
		var input_ein;
		var p;
		var count = 0;
		// var hautfor;

		hautfor: for (var u = 0; u < len_indexgrupcol; u++) {
			for (var i = 0; i < INPUT.length; i++) {
				input_ein = INPUT[i];
				if (input_ein == null)
					continue;
				p = input_ein.getAttribute("p");
				if (p == null)
				continue;
				if (indexgrupcol[u] == p) {
					// alert(p)
					tmp_type = input_ein.type;
					if (tmp_type == "text") {
						param.push(input_ein);
						// alert(param)
						serverObj[base_igrup[u]] = input_ein.value;
						// alert(len_indexgrupcol);
						if (++count == len_indexgrupcol) {
							break hautfor;
						}
						break;
					}
				}
			}
		}
		if (count != len_indexgrupcol) {
			var TEXTAREA = vsb.dom.suche_tagname_divcontainer(thisObj,
				"TEXTAREA");
			// var hautfor1;
			hautfor1: for (var u = 0; u < len_indexgrupcol; u++) {
				for (var i = 0; i < TEXTAREA.length; i++) {
					input_ein = TEXTAREA[i];
					if (input_ein == null)
						continue;
					p = input_ein.getAttribute("p");
					if (p == null)
						continue;
					if (indexgrupcol[u] == p) {
						// alert(p)
						tmp_type = input_ein.type;

						if (tmp_type == "textarea") {
							param.push(input_ein);
							// alert(param)
							serverObj[base_igrup[u]] = input_ein.innerText;
							// alert(len_indexgrupcol);
							if (++count == len_indexgrupcol) {
								break hautfor1;
							}
							break;
						}
					}
				}
			}
			if (count != len_indexgrupcol) {

				alert("ERROR 58926 element nicht gefunden!!!!!!! definiert:"
					+ len_indexgrupcol + " gefunden: " + count);
			}

			// alert("ERROR 58923 element nicht gefunden!!!!!!! definiert:"
			// + len_indexgrupcol + " gefunden: " + count);
		}
		return param;
	}

	function clean_indexgrupcol(thisObj) {

		var DIV = vsb.dom.suche_object_tagname(thisObj, "DIV");
		var index_A = thisObj.getAttribute("indexgrupcol").split(",");

		var inputs = DIV.getElementsByTagName("INPUT");
		var inputElement;
		for (var u = 0; u < index_A.length; u++) {
			for (var i = 0; i < inputs.length; i++) {
				inputElement = inputs[i];
				var p = inputElement.getAttribute("p");
				if (p == index_A[u]) {
					inputElement.value = "";


					if (inputElement.onchange)
						inputElement.onchange();
					else
						vsb.effect.animate_standard_01(inputElement, "yellow");
					break;
				}
			}
		}
	}
}

window.setTimeout(function () {

	vsb.alert = function (message, title, zeit_aktiv_miliskunden_optional) {

		try {
			if (typeof message === 'string') {

				// var replacer = new RegExp(/\n/,"g");
				message = message.replace(/\r?\n/g, '<br />');
				// alert(3)
				// alert(message)

			} else {
				// alert(1)
				if (message == null)
					message = "null";
				else
					message = "" + message;

			}
			if (title == null)
				title = vsb.K.Nachricht

			var width = 600;
			if (message.length > 500)
				width = 1000;

			if (zeit_aktiv_miliskunden_optional) {

				var mes = '<div class="ui-state-highlight ui-corner-all cis-style-ui-state-5232">' +
					'<p><span class="ui-icon ui-icon-info cis-style-ui-icon"></span>' +
					'<strong>' + title + '' + ((title.length > 0) ? ": " : "") + '</strong>' + message + '</p>' +
					'</div>';
				var div = ('<div class="ui-widget" id="vsb_warnung">' + mes + '</div>');

				var dialogObj = vsb.dom.createDialog("vsb_warnung", div, "Info", width,
					"auto");

				window.setTimeout(function () {
					dialogObj.dialog('close');
				}, zeit_aktiv_miliskunden_optional)
				return dialogObj;
			} else {

				var mes = '<div class="ui-widget"   >' +
					'<div class="ui-state-error ui-corner-all cis-style-ui-state-5232">' +
					'<p><span class="ui-icon ui-icon-alert cis-style-ui-icon"></span>' +
					'<strong>' + title + ':  </strong>' + message + '</p>' +
					'</div>' +
					'</div>';

				var dialogObj = vsb.dom.createDialog("vsb_alert", mes, "Alert", width,
					"auto");

				dialogObj.dialog.prev(".ui-dialog-titlebar").css("background", "#9E0000");

				return dialogObj;

			}

		} catch (e) {
		}
	};

}, 700);


function post_04_attribute(thisObj) {
	var param;
	var paramObj = {};

	for (var i = 2; (param = thisObj.getAttribute("a" + i)) != null; i++) {
		paramObj["a" + i] = param;
	}

	for (var i = 0; (param = thisObj.getAttribute("t" + i)) != null; i++) {
		paramObj["t" + i] = document.getElementById(param).innerText;
	}

	for (var i = 0; (param = thisObj.getAttribute("v" + i)) != null; i++) {
		paramObj["v" + i] = document.getElementById(param).value;
	}

	paramObj.value = thisObj.value;
	paramObj.id = thisObj.id;
	paramObj.name = thisObj.name;

	// alert(paramObj.value);
	paramObj.m = thisObj.getAttribute('a1');
	post_04(thisObj.getAttribute('a0'), paramObj, function (data, status) {
		if (data == "") {
			vsb.effect.animate_standard_01(thisObj, "green");
		} else {
			thisObj.title = data;
			vsb.effect.animate_standard_01(thisObj, "red");
		}
	});

}

function post_04_attribute_2(thisObj, verpatung_MS) {
	window.setTimeout(function () {
		post_04_attribute(thisObj);
	}, verpatung_MS);
}

vsb.progress = function (timeOut) {

	var jquery_getElementById = vsb.jquery.selectors.getElementById;
	var dialogObj = jquery_getElementById("dialog423422_id");

	if (dialogObj == null) {
		var dialogObj = $("<div id='dialog423422_id'></div>")
		dialogObj
			.html('<div class="progress-label">vorbereiten...</div><div id="progressbar24245_id"></div>');
		$("body").append(dialogObj);
	}
	if (!vsb.progress_count)
		vsb.progress_count = 1;
	var progressTimer, progressbar = $("#progressbar24245_id"), progressLabel = $(".progress-label"), dialogButtons = [{
		text: "Close 1",
		click: function () {
			closeDownload()
		}
	}], dialog = dialogObj.dialog({
		autoOpen: false,
		closeOnEscape: false,
		resizable: false,
		buttons: dialogButtons,
		open: function () {
			progressTimer = setTimeout(progress, 2000);
		},
		beforeClose: function () {

		}
	})

	progressbar.progressbar({
		value: false,
		change: function () {
			progressLabel.text("Current Progress: " + vsb.progress_count + ". "
				+ progressbar.progressbar("value") + "%");
		},
		complete: function () {
			progressLabel.text("Warten Sie noch ein Moment bitte.");
			dialog.dialog("option", "buttons", [{
				text: "Close",
				click: closeDownload
			}]);
			$(".ui-dialog button").last().focus();
			vsb.progress_count++;
			vsb.progress(timeOut);
		}

	});

	function progress() {
		var val = progressbar.progressbar("value") || 0;

		progressbar.progressbar("value", val + Math.floor(Math.random() * 3));

		if (val <= 99) {
			progressTimer = setTimeout(progress, timeOut);
		}
	}

	var closeDownload = function () {
		count = 1;
		clearTimeout(progressTimer);
		dialog.dialog("option", "buttons", dialogButtons).dialog("close");
		progressbar.progressbar("value", 0);
		progressLabel.text("vorbereiten...");
		vsb.progress_count = 1;
		return progressbar;
	}

	dialog.dialog("open");

	return closeDownload;

}





vsb.dataTables_erstellen_split1$2_spalte$ende_mit_jquery_obj = function (jquery_obj, id_table, data,
	wie_viel, columnDefs_A__optional, allPropertiesObj_optional) {

	jquery_obj.html("<table id='" + id_table + "' class='table table-striped table-bordered table-hover  ' style='width:100%' ><tr><td></td><tr></table>");
	return vsb.dataTables_erstellen_split1$2_spalte$ende(id_table, data, wie_viel, columnDefs_A__optional, allPropertiesObj_optional);
};


vsb.dataTables_erstellen_split1$2_spalte$ende = function (id_table, data,
	wie_viel, columnDefs_A__optional, allPropertiesObj_optional) {
	var array = data.split("\x01");
	var split2 = "\x02";
	var array_length = array.length;


	for (i = 0; i < array_length; i++)
		array[i] = array[i].split(split2);
	var columns_ = array.splice(array_length - 1, 1);
	columns_ = columns_[0]
	for (var i = 0; i < columns_.length; i++) {
 	columns_[i] = {
			title: columns_[i]
		};

	}

	var table = $("#" + id_table);
	if (allPropertiesObj_optional) {
		allPropertiesObj_optional["data"] = array;
		allPropertiesObj_optional["columns"] = columns_;
	} else {
		allPropertiesObj_optional = {
			data: array,
			columns: columns_,
			//		"ordering": false,
			"deferRender": false,
			"bJQueryUI": false,
			"bDestroy": true,
			"iDisplayLength": wie_viel,
			"bLengthChange": false,
			"pageLength": 5,
			"sDom": '<"top"flp>rt<"bottom"i><"clear">',
			"columnDefs": columnDefs_A__optional,
			"info": false,
			"language": {
				"url": "/assets/i18n/lang/german.json"
			}
		};
	}

	return table.DataTable(allPropertiesObj_optional);
}


function berechtigung_program_dialog(thisObj, objParam) {


	var id_smart, title_smart;
	if (objParam.id_smart == null) {
		id_smart = "b_p_d_29349234";
	} else {
		id_smart = objParam.id_smart;
	}
	if (objParam.title_smart == null) {
		title_smart = "Berechtigung" + " (" + objParam.prg + ")";;
	} else {
		title_smart = objParam.title_smart + " (" + objParam.prg + ")";;;
	}

	// alert(title_smart);
	var html = "<form action='#' id='" + id_smart + "_form'>"
		+ "<table id='" + id_smart + "' class='table table-striped table-bordered' cellspacing='0' style='width='100%;'><tr><td><i class='fa fa-spinner fa-spin'></i></td><tr></table></form>";
	var dialogObj = vsb.dom.createDialog_2(id_smart + "_dialog", html, false, {
		title: title_smart,
		height: "auto",
		width: "1300px",
		modal: true,
		position: "right",
		close: function () {

			location.reload();
		}
	});

	objParam.m = "berechtigung_program_dialog";

	post_04('de.vsb.web_webservice.view.BerechtigungGlobalView', objParam,
		function (data) {

			if (data == '') {
				alert("fehler 234234299993");
				return;
			}

			if (data.charAt(0) == '§') {
				alert(234234);
				return;
			}
			vsb.dataTables_erstellen_split1$2_spalte$ende(id_smart, data, 15);
		});
}

  function button_berechtigung_aufheben (thisObj, id_smart, objParam ) {
	berechtigung_set(objParam.prg, objParam.mod, "", thisObj, function (data) {
		if (data != "")
			$('#cont' + objParam.mod).append('<div class="color-red-1">' + data + '</div>');
		else
			$('#cont' + objParam.mod).collapse('hide');
	});
};

function getDefault_Button (id_smart) {

	if (vsb.berechtigungslevel != '0')
	return "";

	return  "<input Id='button_intern_"+id_smart+"' type='button' <input type='button' class='btn btn-secondary btn-fix btn-rounded btn-speichern-hostlistener'  value='" + vsb.kons_berechtigung_aufheben+ "' />";
};


function berechtigung_getCheckBox_ARRAY_CHAR_TYPE_BOOLEAN_0_IST_FALSE(thisObj, objParam, html_param) {


	var id_smart, title_smart;
	if (objParam.id_smart == null) {
		id_smart = "b_g_a_c_t_b_0_i_f_"+objParam.prg+"_"+objParam.mod;
	} else {
		id_smart = objParam.id_smart+ "_"+objParam.prg+"_"+objParam.mod;
	}
	if (objParam.title_smart == null) {
		title_smart = "Berechtigung Programm";
	} else {
		title_smart = objParam.title_smart;
	}


	objParam.m = "berechtigung_getCheckBox_ARRAY_CHAR_TYPE_BOOLEAN_0_IST_FALSE";

	post_04('de.vsb.web_webservice.view.BerechtigungGlobalView', objParam,
		function (data) {
			var json = JSON.parse(data);
			var html = json.html;
			var benutzervalues_optional = json.benutzervalues;


			var html = "<form action='#' id='" + id_smart + "_form'>"
				+ "<table id='" + id_smart + "' class='table' cellspacing='0' style='width:100%;background:#ebedf7;><tr><td style='border-top: 0 !important'>" + html + "</td><tr></table></form>";

			var button = "<input id='button_intern_034241851095"+id_smart+"' type='button' <input type='button' class='btn btn-success btn-fix btn-rounded btn-speichern-hostlistener'   value='" + vsb.kons_speichern + "' />";
			var button2 = "<input id='button_intern_23429348729"+id_smart+"' vsb_m='berechtigung_all_execute'  name='default_values_laden' type='button' <input type='button' class='btn btn-secondary btn-fix btn-rounded btn-speichern-hostlistener'   value='" + vsb.kons_default_laden+ "' />";

		var innerHTML_ = document.getElementById("berechtigung_user_4354353").innerHTML;

		if (innerHTML_== "0")
			var button3 = "<input Id='button_intern_75938457209857"+id_smart+"' vsb_m='berechtigung_all_execute'  name='default_values_laden' type='button' <input type='button' class='btn btn-secondary btn-fix btn-rounded btn-speichern-hostlistener'  value='" + vsb.kons_berechtigung_aufheben+ "' />";
		else
			var button3 = "<input Id='button_intern_75938457209857"+id_smart+"'  style='display:none'/>";

			html += button+button2+button3+getDefault_Button (id_smart);



			$('#berechtigung_container_prognr_' + objParam.mod).html(html);

			$( "#button_intern_23429348729"+id_smart ).click(function() {
				berechtigung_set2(objParam.prg, objParam.mod, 'DefaultValuesLaden',  null, document.getElementById( "button_intern_23429348729"+id_smart  ), function (data) {
					if (data != "")
						$('#cont' + objParam.mod).append('<div class="color-red-1">' + data + '</div>');
					else
						$('#cont' + objParam.mod).collapse('hide');
				});

				return;
			  });


			  $( "#button_intern_75938457209857"+id_smart ).click(function() {
						button_berechtigung_aufheben (null, null, objParam );
				return;
			  });



			$("#button_intern_034241851095"+id_smart).click(function () {
				var param = $("#" + id_smart + "_form").serializeArray();
				var value = benutzervalues_optional;
				var neuValue = "";
				for (var i = 0; i < value.length; i++) {
					neuValue += "0";
				}
				for (var i = 0; i < param.length; i++) {
					var nummmer = param[i].name;
					neuValue = neuValue.replaceAt(parseInt(nummmer), "1");
				}
				berechtigung_set(objParam.prg, objParam.mod, neuValue, thisObj, function (data) {
					if (data != "")
						$('#cont' + objParam.mod).append('<div class="color-red-1">' + data + '</div>');
					else
						$('#cont' + objParam.mod).collapse('hide');
				});
				return;
			});


			$("#button_intern_"+id_smart).click(function () {

				button_berechtigung_aufheben (thisObj, id_smart, objParam );
			});


		});
}


function berechtigung_element_drowndown_liste(thisObj, objParam){
	var id_smart = objParam.prg + "_"+ objParam.mod;


	objParam.m ="berechtigung_element_drowndown_liste";

	post_04('de.vsb.web_webservice.view.BerechtigungGlobalView', objParam,
	function (data) {
let json = JSON.parse(data);
let html_param = json.html;
let benutzervalues = json.benutzervalues;


var button2 = getDefault_Button (id_smart);

var html = "<form action='#' id='form_" + id_smart + "'>"
+  html_param + "<br /><br /><input id='button_intern_berechtigung_element_drowndown_liste"+id_smart+"'  type='button' <input type='button' class='btn btn-success btn-fix btn-rounded btn-speichern-hostlistener'   value='" + vsb.kons_speichern + "' />"+button2+"</form>";

$('#berechtigung_container_prognr_' + objParam.mod).html(html);
$('#select_element_name_'+id_smart).val(benutzervalues);

$("#button_intern_"+id_smart).click(function () {
	button_berechtigung_aufheben (thisObj, id_smart, objParam );
});


$("#button_intern_berechtigung_element_drowndown_liste"+id_smart).click(function () {
	berechtigung_element_drowndown_liste_execute(this);
});


function berechtigung_element_drowndown_liste_execute(thisObj) {
	var param = $("#form_" + id_smart ).serializeArray();
	if (param[0] == null) {
		vsb.alert("Element not found ref:42394");
		return;
	}

	if (param[0].value != null) {
		var value = param[0].value;
		berechtigung_set(objParam.prg, objParam.mod, value, thisObj, function () {
			window.setTimeout(function () {

				//	berechtigung_program_dialog(this,{prg:objParam.prg}

				$('#cont' + objParam.mod).collapse('hide');

				;
			}, 1000);
		});
		return;
	}

}
	});
}


function berechtigung_element_dialog_html_all(thisObj, objParam, html_param, benutzervalues_optional, callback) {

	var id_smart, title_smart;
	if (objParam.id_smart == null) {
		id_smart = "b_e_d_h_a";
	} else {
		id_smart = objParam.id_smart;
	}
	if (objParam.title_smart == null) {
		title_smart = "Berechtigung Programm";
	} else {
		title_smart = objParam.title_smart;
	}

	html_param = html_param.replaceAll("\x03", "'");

	var html = "<form action='#' id='" + id_smart + "_form'>"
		+ "<table id='" + id_smart + "' class='table table-striped table-bordered' cellspacing='0' style='width='100%;background:#ebedf7;'><tr><td>" + html_param + "</td><tr></table></form>";


	var button = "<input Id='button_intern_00929347858' type='button' <input type='button' class='btn btn-success btn-fix btn-rounded btn-speichern-hostlistener'   value='" + vsb.kons_speichern + "' />";
	var button2 = getDefault_Button (id_smart);

	html += button+button2;

	$('#berechtigung_container_prognr_' + objParam.mod).html(html);

	$("#button_intern_"+id_smart).click(function () {
		button_berechtigung_aufheben (thisObj, id_smart, objParam );
	});

	if (callback != null && callback == "vsb.callback_ARRAY_CHAR_TYPE_BOOLEAN_0_IST_FALSE") {


		$("#button_intern_00929347858").click(function () {
			callback_ARRAY_CHAR_TYPE_BOOLEAN_0_IST_FALSE(this);
		});
	} else {

		$("#button_intern_00929347858").click(function () {
			berechtigung_element_dialog_html_all_execute(this);
		});
	}


	function berechtigung_element_dialog_html_all_execute(thisObj) {
		var param = $("#" + id_smart + "_form").serializeArray();
		if (param[0] == null) {
			vsb.alert("Element not found ref:42394");
			return;
		}

		if (param[0].value != null) {
			var value = param[0].value;
			berechtigung_set(objParam.prg, objParam.mod, value, thisObj, function () {
				window.setTimeout(function () {

					//	berechtigung_program_dialog(this,{prg:objParam.prg}

					$('#cont' + objParam.mod).collapse('hide');

					;
				}, 1000);
			});
			return;
		}

		$('#cont' + objParam.mod).append('<div class="color-red-1">' + "Element not found ref:845" + '</div>');
	}
	return;
}



function berechtigung_element_dialog(thisObj, objParam) {
	var id_smart, title_smart;
	if (objParam.id_smart == null) {
		id_smart = "b_e_d_1";
	} else {
		id_smart = objParam.id_smart;
	}
	if (objParam.title_smart == null) {
		title_smart = "Berechtigung Programm";
	} else {
		title_smart = objParam.title_smart;
	}


	var html = "<form action='#' id='" + id_smart + "_form'>"
		+ "<table id='" + id_smart + "'  class='table table-striped table-bordered'   cellspacing='0' style='width:100%;background:#ebedf7;'><tr><td><i class='fa fa-spinner fa-spin'></i></td><tr></table></form>";


	$('#berechtigung_container_prognr_' + objParam.mod).html(html);

	objParam.m = "berechtigung_program_dialog";

	post_04('de.vsb.web_webservice.view.BerechtigungGlobalView', objParam,
		function (data) {
			if (data == '') {
				vsb.alert("keine Berechtigung ref:4");
				$('#berechtigung_container_prognr_' + objParam.mod).html("nein nein...");
				return;
			}
			if (data.charAt(0) == '§') {
				   $(".typ_integer_komma_mit_positionen_collapse").map(function() {


			//	alert(	$(this).find().$('#berechtigung_container_prognr_' + objParam.mod).html());

				if ($(this).html().indexOf('berechtigung_container_prognr_' + objParam.mod)>0)  {
					return;
				}

				  		$(this).collapse('hide');
				  	}).get();
				 $(".typ_integer_komma_mit_positionen").map(function() {
					this.innerHTML = "";
				}).get();


				$('#berechtigung_container_prognr_' + objParam.mod).html(data.substring(1));


			//	init_typ_array_string_json_view_multiselect(objParam.prg, objParam.mod);


				var nach_id = objParam.prg + "_" + objParam.mod;

		setTimeout(() => {



			if (document.getElementById("init_search_server_multiselect"))
			{
				init_typ_array_string_json_view_multiselect(objParam.prg, objParam.mod);
			}


			var button_default = document.getElementById('button_intern_default_value_' + nach_id);


			if (button_default)
			{
				button_default.onclick =
				function() { berechtigung_set2(objParam.prg + "", objParam.mod + "", null, null, button_default); }
			}

			var save_button = 	document.getElementById('save_berechtigung_button030821');

			if (save_button)
			{
				save_button.onclick =
				function() {jquery_uix_multiselect_execute("jquery_uix_multiselect_execute_form" + nach_id + "", objParam.prg + "", objParam.mod + "", "", save_button );};

			}

		}, 100);

				return;
			}

				vsb.dataTables_erstellen_split1$2_spalte$ende(id_smart, data, 15);

			//	html_button +=	getDefault_Button (id_smart) ;

				var html_button = "<input type='button' id='save_berechtigung_button040821' style='margin-top: 10px'  class='btn btn-success btn-fix btn-rounded btn-speichern-hostlistener' value='" + vsb.kons_speichern + "' />";
				html_button +=	getDefault_Button (id_smart) ;

/*
				script_onclick =   "   <script nonce='EDNnf03nceIOfn39fn3e9h3sdfa'> "
				+ " document.getElementById('save_berechtigung_button040821').onclick = function() { vsb.berechtigung_element_execute(this,null); return false; }"
*/

			//	html_button += script_onclick;

				$('#' + id_smart + '_form').append(html_button);

				setTimeout(() => {
					document.getElementById('save_berechtigung_button040821').onclick = function() { vsb.berechtigung_element_execute(this,null); return false; };
				}, 100);

				$("#button_intern_"+id_smart).click(function () {
					button_berechtigung_aufheben (thisObj, id_smart, objParam);
				});
		});


	vsb.berechtigung_element_execute = function (thisObj) {
		var param = $("#" + id_smart).DataTable().$('input, select').serialize();
		param += "&m=berechtigung_element_execute&program_nr=" + objParam.prg;
		if (objParam.mod != null)
			param += "&mod_nr=" + objParam.mod;


		var checkbox_on = '&checkbox_on=';
		var checkbox_off = '&checkbox_off=';
		var split1 = "\x01";

		$("#" + id_smart).DataTable().$('input[type=checkbox]').each(function () {

			if (this.checked)
				checkbox_on += this.name + split1;
			else
				checkbox_off += this.name + split1;
		});
		if (checkbox_on.charAt(checkbox_on.length - 1) == split1)
			checkbox_on = checkbox_on.substring(0, checkbox_on.length - 1);
		if (checkbox_off.charAt(checkbox_off.length - 1) == split1)
			checkbox_off = checkbox_off.substring(0, checkbox_off.length - 1);
		param += checkbox_on;
		param += checkbox_off;

		post_04('de.vsb.web_webservice.view.BerechtigungGlobalView', param,
			function (data) {
        nach_berechtigung_all_execute(data,thisObj ,null);
      });
	}
}

function berechtigung_sql_dialog(thisObj, tabelle_voll_name, program_nr, index_2, objParam, html_kopf) {
	var html_kopf_var = "<input type='button' class='btn btn-success btn-fix btn-rounded btn-speichern-hostlistener'    onclick='vsb.berechtigung_sql_execute(this)' value='" + vsb.kons_speichern + "' />";
	var id = "berechtigung_sql_dialog_id";


	html_kopf_var +=	getDefault_Button (id)


	if (html_kopf != null)
		html_kopf_var += html_kopf;


	var html = "<form action='#' id='berechtigung_sql_dialog_form'>"

		+ "<table  id='berechtigung_sql_dialog_id' class='table table-striped table-bordered' cellspacing='0' width='100%'  ><tr><td><i class='fa fa-spinner fa-spin></i></td></tr></table></form>"
		;

	var title_smart;

	if (objParam == null || objParam.title_smart == null) {
		title_smart = "Berechtigung: " + tabelle_voll_name + " (" + program_nr + "/+" + index_2 + ")";
	} else {
		title_smart = objParam.title_smart + " (" + program_nr + "/+" + index_2 + ")";
	}

	$('#berechtigung_container_prognr_' + index_2).html(html)

	if (objParam != null) {
		objParam.m = 'berechtigung_sql_dialog';
		objParam.program_nr = program_nr;
		objParam.tabelle_voll_name = tabelle_voll_name;
	} else {
		objParam = {
			m: 'berechtigung_sql_dialog',
			program_nr: program_nr,
			tabelle_voll_name: tabelle_voll_name
		};

	}
	if (index_2 != null)
		objParam.index2 = index_2;



	post_04('de.vsb.web_webservice.view.BerechtigungGlobalView', objParam,
		function (data) {
			if (data == '') {
				alert("fehler 3");

			} else {

				var data_A = data.split("\x03");
				vsb.dataTables_erstellen_split1$2_spalte$ende(id,
					data_A[0], 10);

				$('.form-control .form-control-sm input').addClass('form-control form-control-rounded form-control-solid');

				$("#berechtigung_sql_dialog_form").append(data_A[2]).append("<br /><br />").append(html_kopf_var).append('<div id="cont_fehler_container_vsb_' + objParam.index2 + '" class="color-red-1"></div>');

				$("#button_intern_"+id_smart).click(function () {
					button_berechtigung_aufheben (thisObj, id, objParam );
				});

			}

		});

	vsb.berechtigung_sql_execute = function (thisObj) {

		var param = $("#" + id).DataTable().$('input, select').serialize();
		param += "&m=berechtigung_sql_execute&program_nr=" + program_nr
			+ "&tabelle_voll_name=" + tabelle_voll_name;
		if (index_2 != null)
			param += "&index2=" + index_2;

		post_04('de.vsb.web_webservice.view.BerechtigungGlobalView', param,
			function (data) {
				if (data == '') {
			$('#cont' + index_2).collapse('hide');
					return;
				} else {
					vsb.effect.animate_standard_01(thisObj, "red");
					thisObj.title = data;

					$('#cont_fehler_container_vsb_' + objParam.index2).html(data);

				}
			});

	}

}


function berechtigung_04_dialog(thisObj, id, tabelle_voll_name, program_nr, index_2, objParam, html_kopf) {
	var html_kopf_var = "";
	if (html_kopf != null)
		html_kopf_var += html_kopf;

	// var id = "berechtigung_04_dialog_id";
	var html = "<form action='#' id='berechtigung_04_dialog_form'>"
		+ html_kopf_var
		+ "<i class='fa fa-spinner fa-spin></i></form>";

	var dialogObj = vsb.dom.createDialog("dialog_" + id, html, vsb.K.Filter
		+ " Permanent (" + tabelle_voll_name + ")", 1000, null, "top");
	if (objParam != null) {
		objParam.m = 'berechtigung_04_dialog';
		objParam.program_nr = program_nr;
		objParam.tabelle_voll_name = tabelle_voll_name;
		// objParam.param = mehr_param;
	} else {
		objParam = {
			m: 'berechtigung_04_dialog',
			program_nr: program_nr,
			tabelle_voll_name: tabelle_voll_name
		};

	}
	if (index_2 != null)
		objParam.index2 = index_2;



	post_04('de.vsb.web_webservice.view.BerechtigungGlobalView', objParam,
		function (data) {

			if (data == '') {
				alert("fehler 334");

			} else {


				var html = "<form action='#' id='berechtigung_04_dialog_form'>"
					+ data
					+ "</form>";

				dialogObj.html(html);



			}

		});
	if (objParam.title)
		dialogObj.dialog('option', 'title', objParam.title);


}

/**
 * @param berechtigung_set(programm_nr,component_nr,value);
 */
function berechtigung_set(programm_nr, component_nr, value, thisObj, callback) {
	berechtigung_set_obj({ programm_nr: programm_nr, component_nr: component_nr, value: value }, thisObj, callback);
}


/**
 * @param berechtigung_set(programm_nr,component_nr,value);
 */
function berechtigung_set2(programm_nr, component_nr, value, mehr_param_obj_optional, thisObj, callback) {

if (value== null)
value = thisObj.getAttribute("vsb_value");



	if (mehr_param_obj_optional == null){
		mehr_param_obj_optional = {};
		mehr_param_obj_optional.m = thisObj.getAttribute("vsb_m");
}
	mehr_param_obj_optional.programm_nr = programm_nr;
	mehr_param_obj_optional.component_nr = component_nr;
	mehr_param_obj_optional.value = value;



//	berechtigung_set_obj(mehr_param_obj_optional, thisObj, callback);
//	ParamObj.m = "berechtigung_all_execute";
	post_04('de.vsb.web_webservice.view.BerechtigungGlobalView', mehr_param_obj_optional,
		function (data) {
			nach_berechtigung_all_execute(data,thisObj ,callback);
		});

}
/**
 * @param berechtigung_set_obj({programm_nr:0,component_nr:0,value:''});
 */
function berechtigung_set_obj(ParamObj, thisObj, callback) {
	ParamObj.m = "berechtigung_all_execute";
	post_04('de.vsb.web_webservice.view.BerechtigungGlobalView', ParamObj,
		function (data) {
			nach_berechtigung_all_execute(data,thisObj ,callback);
		});
}




function berechtigung_get_1_position_hierarchie(programm_nr, component_nr, callback) {
	var ParamObj = {};
	ParamObj.m = "berechtigung_get_1_position_hierarchie";
	ParamObj.programm_nr = programm_nr;
	ParamObj.component_nr = component_nr;
	post_04('de.vsb.web_webservice.view.BerechtigungGlobalView', ParamObj,
		function (data) {
			callback(data);
		});

}

function getParameterUrl(name, url) {
	if (!url) url = window.location.href;
	name = name.replace(/[\[\]]/g, "\\$&");
	var regex = new RegExp("[?&]" + name + "(=([^&#]*)|&|#|$)"),
		results = regex.exec(url);
	if (!results) return null;
	if (!results[2]) return '';
	return decodeURIComponent(results[2].replace(/\+/g, " "));
}


function setCharAt(str, index, chr) {

	if (index > str.length - 1) return str;
	// alert(str+" | "+ (str.substr(0, index) + chr + str.substr(index + 1)));
	return str.substr(0, index) + chr + str.substr(index + 1);
}


function jquery_uix_multiselect_execute(form_id, programm_nr, component_nr, value, thisObj, callback) {




	var ParamString = "logik_besondern=multiselect01&programm_nr=" + programm_nr + "&component_nr=" + component_nr;
	var param = $("#" + form_id).serialize();

//	alert(thisObj.value +"/1 "+form_id +"/2 "+ programm_nr+"/3 "+ component_nr+"/4 "+value+"/5 "+ thisObj+"/6 "+ callback+"/7 "+ param);
	if (param.length != 0)
		ParamString = param + "&" + ParamString

		// ParamString

	berechtigung_set_stringParam(ParamString, thisObj, function (data) {
		if (data == "") {
			window.setTimeout(function () {
				$('#cont' + component_nr).collapse('hide');
			}, 1000);
		} else {
			$('#cont' + component_nr).append('<div class="color-red-1">' + data + '</div>');
		}
	});
}

function berechtigung_set_stringParam(ParamString, thisObj, callback) {
	ParamString += "&m=berechtigung_all_execute";

//	ParamString = encodeURIComponent(ParamString);

	post_04('de.vsb.web_webservice.view.BerechtigungGlobalView', ParamString,
	function (data) {	nach_berechtigung_all_execute(data,thisObj,callback )	});
}

function nach_berechtigung_all_execute(data,thisObj,callback){
	let jsonObj =	JSON.parse(data);
	if (callback)
		callback(jsonObj.error);
	if (jsonObj.error == '') {
		if (thisObj)
			vsb.effect.animate_standard_01(thisObj, "green");
      // alert(jsonObj.value );
      // alert($('#berechtigung-haupt_div_671838').html());
if (jsonObj.value != ""){
$('#container-berechtigungskonflikte').html(jsonObj.value );
$('#berechtigung-haupt_div_671838').modal('show');

setTimeout(function(){

	var values = document.getElementById("berechtigung_values671838").innerHTML;
	var button_uebernehmen = document.getElementById("execute_berechtigunghauptbutton671838");

	if (button_uebernehmen)
	{
		button_uebernehmen.onclick = 	function() { execute_berechtigunghauptbutton671838(thisObj, values)};
	}


 }, 200);

}
	} else {
		if (thisObj)
			vsb.effect.animate_standard_01(thisObj, "red");
		vsb.alert(jsonObj.error, "Warnung", 15000);
	}
}

function execute_berechtigunghauptbutton671838(thisobj, value_param){
	var var_param_array =[];
	var selected = [];
	$('#berechtigunghauptform_671838 input:checked').each(function() {
		var_param_array.push($(this).attr('name'));
	});

	var paramObj = {};
	var paramObj = get_put_paramobj("#berechtigunghauptform_671838", paramObj);
	paramObj.m= "berechtigung_all_execute_idParameter";
	paramObj.array= var_param_array;
	paramObj.value= value_param;
		   var that = this;


		   post_04('de.vsb.web_webservice.view.BerechtigungGlobalView', paramObj,


		   function (data) {
	if (data== "")
	{

	try {
	$('#berechtigung-haupt_div_671838').modal('hide').destroy();
	}
	catch (e)
	{

	}
}
	else
vsb.alert(data, "Error", 15000);
			});

}


function datum_zeit_test(thisObj, value, format, format2) {
	var m = moment(value, format);

	if (m.isValid()) {
		thisObj.value = m.format(format);

		return true;
	} else {
		if (format2) {
			var m = moment(value, format2);
			if (m.isValid()) {

				thisObj.value = m.format(format2);
				return true;
			} else {
				vsb.effect.animate_standard_01(thisObj, "red");
				return false;
			}
		}
		vsb.effect.animate_standard_01(thisObj, "red");
		return false;
	}
}





function konstanten_laden(param_A, callback) {
	$.post(vsb.s.system.CONTEXTPATH + "/de/vsb/baseweb/allgemein/KonstanteVerwaltenB.vsb4", { m: "get_konstanten", konstanten: param_A },
		function (data) {
			var obj = JSON.parse(data);
			for (var i = 0; i < param_A.length; i++) {
				vsb.K[param_A[i]] = obj[param_A[i]];
			}
			if (callback)
				callback();

		});
}


function serarchforallpage(thisObj, text_such_string) {

	var mark = function () {

		// Read the keyword
		var keyword = $("#serarchforallpage_id").val();

		// Determine selected options
		var options = {
			separateWordSearch: true,
			diacritics: true,
			debug: true
		};
		$(".context").unmark({
			done: function () {
				$(".context").mark(keyword, options);
			}
		});
	};

	$("#serarchforallpage_id").on("input", mark);
	$("input[type='checkbox']").on("change", mark);
}
