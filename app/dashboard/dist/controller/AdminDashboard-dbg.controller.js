sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/m/MessageToast",
  "sap/ui/core/util/Export",
  "sap/ui/core/util/ExportTypeCSV",
  "sap/ui/core/util/ExportColumn",
  "sap/ui/core/util/ExportCell",
  "sap/m/MessageBox",
  "sap/ui/export/Spreadsheet",
  "sap/ui/export/library",
  "sap/ui/model/Filter",
  "sap/ui/model/FilterOperator"
], function (
  Controller,
  MessageToast,
  Export,
  ExportTypeCSV,
  ExportColumn,
  ExportCell,
  MessageBox,
  Spreadsheet,
  exportLibrary,
  Filter,
  FilterOperator
) {
  "use strict";

  return Controller.extend("dashboard.controller.AdminDashboard", {

    _sSearchQuery: "",
    _sGenderFilter: "",

    onInit: function () {
      const oModel = new sap.ui.model.odata.v4.ODataModel({
        serviceUrl: "/odata/v4/upskill/",
        operationMode: "Server"
      });
      this.getView().setModel(oModel);
      

      this.byId("userTable").attachEventOnce("updateFinished", () => {
  this._prepareChartData();
});


    },

    onExportCSV: function () {
      const oTable = this.byId("userTable");

      if (!oTable) {
        MessageBox.error("User table not found.");
        return;
      }

      const oBinding = oTable.getBinding("rows");
      if (!oBinding) {
        MessageBox.error("Table binding not found.");
        return;
      }

      const aItems = oBinding.getContexts();
      if (aItems.length === 0) {
        MessageBox.warning("No data available to export.");
        return;
      }

      const aCols = [
        { label: "Name", property: "name" },
        { label: "Date of Birth", property: "dob" },
        { label: "Age", property: "age" },
        { label: "Gender", property: "gender" },
        { label: "Location", property: "location" },
        { label: "Contact Number", property: "contactNumber" },
        { label: "Email", property: "email" },
        { label: "ID Proof", property: "idProof" },
        { label: "Marital Status", property: "maritalStatus" },
        { label: "Family Members", property: "familyMembers" },
        { label: "Occupation", property: "occupation" },
        { label: "Monthly Income", property: "income" },
        { label: "Education Level", property: "education" },
        { label: "Joining As", property: "joiningAs" },
        { label: "Support Needed", property: "supportNeeded" },
        { label: "Languages Known", property: "languages" },
        { label: "Skills", property: "skills" },
        { label: "Availability", property: "availability" },
        { label: "Emergency Contact Name", property: "emergencyName" },
        { label: "Emergency Relation", property: "emergencyRelation" },
        { label: "Emergency Contact Number", property: "emergencyContact" },
        { label: "Interests", property: "interests" },
        { label: "NGO Name", property: "NOG" },
        { label: "Created At", property: "createdAt" }
      ];

      const aData = aItems.map(oCtx => oCtx.getObject());

      const oSpreadsheet = new Spreadsheet({
        workbook: {
          columns: aCols,
          hierarchyLevel: "Level"
        },
        dataSource: aData,
        fileName: "UsersExport.xlsx"
      });

      oSpreadsheet.build()
        .then(() => {
          MessageToast.show("Export completed.");
        })
        .catch((err) => {
          MessageBox.error("Export failed: " + err.message);
        });
    },
  

    onSearch: function (oEvent) {
      this._sSearchQuery = oEvent.getParameter("newValue") || oEvent.getParameter("query");
      this._applyCombinedFilters();
    },

    onFilterGender: function (oEvent) {
      this._sGenderFilter = oEvent.getParameter("selectedItem").getKey();
      this._applyCombinedFilters();
    },

    _applyCombinedFilters: function () {
      const oTable = this.byId("userTable");
      const oBinding = oTable.getBinding("rows");

      if (!oBinding) {
        MessageToast.show("Table binding not found.");
        return;
      }

      const aFilters = [];

      // Multi-field search (case-insensitive)
      if (this._sSearchQuery) {
        const sQueryLower = this._sSearchQuery.toLowerCase();

        const aSearchFields = [
          "name", "email", "location", "occupation", "skills", "languages", "interests"
        ];

        const aSearchFilters = aSearchFields.map(field =>
          new sap.ui.model.Filter({
            path: field,
            operator: sap.ui.model.FilterOperator.Contains,
            value1: sQueryLower,
            caseSensitive: false // Ensures case-insensitive search
          })
        );

        aFilters.push(new sap.ui.model.Filter({
          filters: aSearchFilters,
          and: false // OR logic
        }));
      }

      // Gender filter
      if (this._sGenderFilter) {
        aFilters.push(new sap.ui.model.Filter("gender", sap.ui.model.FilterOperator.EQ, this._sGenderFilter));
      }

      // Apply combined filters with server-side mode
      oBinding.filter(aFilters, "Application");
    },
    onDeleteSelected: function () {
  const oTable = this.byId("userTable");
  const aSelectedIndices = oTable.getSelectedIndices();

  if (aSelectedIndices.length === 0) {
    MessageToast.show("Please select at least one user to delete.");
    return;
  }

  aSelectedIndices.forEach(index => {
    const oContext = oTable.getContextByIndex(index);

    oContext.delete("$auto")
      .then(() => {
        MessageToast.show("User deleted successfully.");
      })
      .catch((err) => {
        MessageBox.error("Error deleting user: " + err.message);
      });
  });
},

onEditSelected: function () {
  const oTable = this.byId("userTable");
  const aSelectedIndices = oTable.getSelectedIndices();

  if (aSelectedIndices.length !== 1) {
    MessageBox.warning("Please select exactly one user to edit.");
    return;
  }

  const oContext = oTable.getContextByIndex(aSelectedIndices[0]);
  const oUserData = oContext.getObject();

  // Create a local JSON model for editing
  const oEditModel = new sap.ui.model.json.JSONModel(oUserData);
  this.getView().setModel(oEditModel, "editModel");

  // Load and open the dialog
  if (!this._pEditDialog) {
    this._pEditDialog = sap.ui.xmlfragment("dashboard.view.fragments.EditUserDialog", this);
    this.getView().addDependent(this._pEditDialog);
  }

  this._editContext = oContext; // Save context for update
  this._pEditDialog.open();     // Open the dialog
},
onSaveEdit: function () {
  const oEditModel = this.getView().getModel("editModel");
  const oUpdatedData = oEditModel.getData();

  // Use patch() on the context
  this._editContext.patch(oUpdatedData)
  .then(() => {
    MessageToast.show("User updated successfully.");
    this._pEditDialog.close();
  })
  .catch((err) => {
    MessageBox.error("Update failed: " + err.message);
  });


},

onCancelEdit: function () {
  this._pEditDialog.close();
},


  });
});
