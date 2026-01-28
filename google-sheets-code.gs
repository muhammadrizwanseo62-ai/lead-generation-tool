/*******************************************************
 * SYSTEM INITIALIZER
 *******************************************************/
function initLeadSystem() {
  const ss = SpreadsheetApp.getActive();

  const sheets = {
    Basic_Leads: "#2196F3",
    Verified_Leads: "#4CAF50",
    Premium_Leads: "#FF9800",
    Summary: "#37474F"
  };

  Object.keys(sheets).forEach(name => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) sheet = ss.insertSheet(name);
    formatSheet(sheet, sheets[name]);
  });

  setupHeaders();
  setupSummary();
}

/*******************************************************
 * FORMATTING & HEADERS
 *******************************************************/
function formatSheet(sheet, color) {
  sheet.clear();
  sheet.setFrozenRows(1);
  sheet.getRange("A1:Z1")
    .setBackground(color)
    .setFontColor("#FFFFFF")
    .setFontWeight("bold");
}

function setupHeaders() {
  const headers = [
    "Company Name","Phone","Email","Address","Website",
    "LinkedIn","Facebook","Instagram",
    "Established","Employees","Revenue","Executives",
    "Phone Valid","Email Valid","Address Clean",
    "Verification Score"
  ];

  ["Basic_Leads","Verified_Leads","Premium_Leads"].forEach(name => {
    const sheet = SpreadsheetApp.getActive().getSheetByName(name);
    sheet.getRange(1,1,1,headers.length).setValues([headers]);
    sheet.autoResizeColumns(1, headers.length);
    applyValidation(sheet);
    applyConditionalFormatting(sheet);
  });
}

/*******************************************************
 * DATA VALIDATION & INTERNAL VERIFICATION
 *******************************************************/
function applyValidation(sheet) {
  const phoneRule = SpreadsheetApp.newDataValidation()
    .requireFormulaSatisfied('=REGEXMATCH(B2,"^\\+?[0-9]{10,15}$")')
    .setAllowInvalid(true)
    .build();

  const emailRule = SpreadsheetApp.newDataValidation()
    .requireFormulaSatisfied('=REGEXMATCH(C2,"^[^@]+@[^@]+\\.[^@]+$")')
    .setAllowInvalid(true)
    .build();

  sheet.getRange("B2:B").setDataValidation(phoneRule);
  sheet.getRange("C2:C").setDataValidation(emailRule);

  sheet.getRange("M2:M").setFormula('=IF(REGEXMATCH(B2,"^\\+?[0-9]{10,15}$"),TRUE,FALSE)');
  sheet.getRange("N2:N").setFormula('=IF(REGEXMATCH(C2,"^[^@]+@[^@]+\\.[^@]+$"),TRUE,FALSE)');
  sheet.getRange("O2:O").setFormula('=UPPER(TRIM(D2))');

  sheet.getRange("P2:P").setFormula(
    '=ROUND((M2*30 + N2*30 + IF(O2<>"",25,0) + IF(E2<>"",15,0)),0)'
  );
}

/*******************************************************
 * CONDITIONAL FORMATTING
 *******************************************************/
function applyConditionalFormatting(sheet) {
  const rules = [];

  rules.push(
    SpreadsheetApp.newConditionalFormatRule()
      .whenNumberGreaterThanOrEqualTo(70)
      .setBackground("#C8E6C9")
      .setRanges([sheet.getRange("P2:P")])
      .build()
  );

  rules.push(
    SpreadsheetApp.newConditionalFormatRule()
      .whenNumberLessThanOrEqualTo(30)
      .setBackground("#FFCDD2")
      .setRanges([sheet.getRange("P2:P")])
      .build()
  );

  rules.push(
    SpreadsheetApp.newConditionalFormatRule()
      .whenFormulaSatisfied('=COUNTIF(B:B,B1)>1')
      .setBackground("#FFF9C4")
      .setRanges([sheet.getRange("B2:B")])
      .build()
  );

  sheet.setConditionalFormatRules(rules);
}

/*******************************************************
 * AUTO-SCALING SHEET MANAGEMENT
 *******************************************************/
function autoScaleSheets() {
  const sheets = ["Basic_Leads","Verified_Leads","Premium_Leads"];
  sheets.forEach(name => {
    const sh = SpreadsheetApp.getActive().getSheetByName(name);
    sh.autoResizeColumns(1, sh.getLastColumn());
    sh.autoResizeRows(1, sh.getLastRow());
  });
}

/*******************************************************
 * DUPLICATE REMOVAL
 *******************************************************/
function removeDuplicates() {
  ["Basic_Leads","Verified_Leads","Premium_Leads"].forEach(name => {
    const sh = SpreadsheetApp.getActive().getSheetByName(name);
    sh.getDataRange().removeDuplicates([2,3]); // Phone + Email
  });
}

/*******************************************************
 * SUMMARY DASHBOARD
 *******************************************************/
function setupSummary() {
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheetByName("Summary");
  sh.clear();

  sh.getRange("A1").setValue("LEAD SYSTEM SUMMARY")
    .setFontWeight("bold")
    .setFontSize(16);

  sh.getRange("A3:A5").setValues([
    ["Basic Leads"],
    ["Verified Leads"],
    ["Premium Leads"]
  ]);

  sh.getRange("B3").setFormula("=COUNTA(Basic_Leads!A2:A)");
  sh.getRange("B4").setFormula("=COUNTA(Verified_Leads!A2:A)");
  sh.getRange("B5").setFormula("=COUNTA(Premium_Leads!A2:A)");

  sh.getRange("A7").setValue("Average Quality Score");
  sh.getRange("B7").setFormula(
    "=ROUND(AVERAGE(Basic_Leads!P2:P,Verified_Leads!P2:P,Premium_Leads!P2:P),0)"
  );

  sh.autoResizeColumns(1, 4);
}

/*******************************************************
 * MOBILE-FRIENDLY MENU
 *******************************************************/
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("🚀 Lead System")
    .addItem("Initialize System", "initLeadSystem")
    .addItem("Auto Scale Sheets", "autoScaleSheets")
    .addItem("Remove Duplicates", "removeDuplicates")
    .addItem("Refresh Summary", "setupSummary")
    .addToUi();
}