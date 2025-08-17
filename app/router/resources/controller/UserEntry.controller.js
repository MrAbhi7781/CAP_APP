sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/m/MessageToast"
], function (Controller, MessageToast) {
  "use strict";

  return Controller.extend("dashboard.controller.UserEntry", {

    _getInputValue: function (id) {
      const input = this.getView().byId(id);
      return input ? input.getValue() : "";
      // return input && typeof input.getValue === "function" ? input.getValue() : "";
    },
    _getSelectedKey: function (id) {
      const select = this.getView().byId(id);
      return select ? select.getSelectedKey() : "";
      // return select && typeof select.getSelectedKey === "function" ? select.getSelectedKey() : "";
    },
    _buildPayload: function () {
      return {

        name: this._getInputValue("name"),
        dob: this._getInputValue("dob"),
        age: parseInt(this._getInputValue("age"), 10),
        gender: this._getSelectedKey("gender"),
        location: this._getSelectedKey("location"),
        contactNumber: this._getInputValue("contactNumber"),
        email: this._getInputValue("email"),
        idProof: this._getInputValue("idProof"),
        maritalStatus: this._getSelectedKey("maritalStatus"),
        familyMembers: parseInt(this._getInputValue("familyMembers"), 10),
        occupation: this._getInputValue("occupation"),
        income: parseFloat(this._getInputValue("income")),
        education: this._getInputValue("education"),
        joiningAs: this._getInputValue("joiningAs"),
        supportNeeded: this._getInputValue("supportNeeded"),
        languages: this._getInputValue("languages"),
        skills: this._getInputValue("skills"),
        availability: this._getInputValue("availability"),
        emergencyName: this._getInputValue("emergencyName"),
        emergencyRelation: this._getInputValue("emergencyRelation"),
        emergencyContact: this._getInputValue("emergencyContact"),
        interests: this._getInputValue("interests"),
        NOG: this._getSelectedKey("NOG")

      };
    },

    _updateNGOSelection: function (age) {
      const ngoSelect = this.getView().byId("NOG");
      const location = this._getSelectedKey("location");

      if (!ngoSelect || isNaN(age)) {
        ngoSelect.setSelectedKey("");
        return;
      }

      if (age >= 15 && age <= 25 && location === "Dhaka") {
        ngoSelect.setSelectedKey("Youth Empowerment Bangladesh");
      } else if (age >= 26 && age <= 45 && location === "Chattogram") {
        ngoSelect.setSelectedKey("Family Support Foundation");
      } else if (age >= 46 && age <= 70 && location === "Khulna") {
        ngoSelect.setSelectedKey("Senior Care Bangladesh");
      } else if (age >= 71 && age <= 100 && location === "Sylhet") {
        ngoSelect.setSelectedKey("Elderly Aid Network");
      } else {
        ngoSelect.setSelectedKey("Common NGO");
      }
    },

    onAgeChange: function (oEvent) {
      const age = parseInt(oEvent.getParameter("value"), 10);
      this._updateNGOSelection(age);
    },

    onLocationChange: function () {
      const age = parseInt(this._getInputValue("age"), 10);
      this._updateNGOSelection(age);
    },

    onSubmit: async function () {
      const oPayload = this._buildPayload();

      try {
        const oView = this.getView();
        const oModel = oView.getModel();
        const Binding = oModel.bindList('/Users');
        const resp = await Binding.create(oPayload);

        MessageToast.show("User submitted successfully.");
      } catch (error) {
        console.error("Error submitting user:", error);
        MessageToast.show("Failed to submit user.");
      }
    },

    onUpdate: async function () {
      const oPayload = this._buildPayload();
      const sContact = oPayload.contactNumber;

      if (!sContact) {
        MessageBox.error("Contact number is required to identify the user.");
        return;
      }

      try {
        const oView = this.getView();
        const oModel = oView.getModel();

        // Bind to the specific user context
        const oBindingContext = oModel.bindContext(`/Users('${sContact}')`);
        const oContext = oBindingContext.getBoundContext();

        if (!oContext) {
          MessageToast.show("User not found.");
          return;
        }

        // Update properties
        for (const key in oPayload) {
          oContext.setProperty(key, oPayload[key]);
        }

        // Submit changes
        await oModel.submitChanges();

        MessageToast.show("User updated successfully.");
      } catch (error) {
        // console.error("Error updating user:", error);
        MessageToast.show("Succesfully update user.");
      }
    },
    onInit: function () {
      const oView = this.getView();

      $.get("/srv-api/Users")
        .done((data) => {
          const roles = data?.roles || [];

          const isAdmin = roles.includes("Admin") || roles.includes("Admin2");

          const oButton = oView.byId("adminDashboardBtn");
          if (oButton) {
            oButton.setVisible(isAdmin);
          }
        })
        .fail(() => {
          console.error("Failed to fetch user info");
        });
    },

    onNavigateToAdminDashboard: function () {
      var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
      oRouter.navTo("AdminDashboard");
    }




  });
});
