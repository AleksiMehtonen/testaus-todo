/* eslint-disable no-undef */

/// <reference types="Cypress" />

describe('ToDo-sovelluksen E2E-testit', () => {

  beforeEach(() => {
    // Avataan ToDo-sovellus
    cy.visit('http://localhost:5173');

    // Tyhjennetään LocalStorage ennen jokaista testiä
    cy.clearLocalStorage();
  });

  it('avaa ToDo-sovelluksen', () => {

    // Tarkistetaan, että sovelluksen otsikko näkyy
    cy.contains('ToDo').should('be.visible');

  });

  it('luo uuden tehtävän ja näyttää sen listassa', () => {

    // Täytetään tehtävän otsikko
    cy.get('#topic')
      .type('Testitehtävä')
      .should('have.value', 'Testitehtävä');

    // Täytetään tehtävän kuvaus
    cy.get('#description')
      .type('Tämä on testitehtävän kuvaus')
      .should('have.value', 'Tämä on testitehtävän kuvaus');

    // Tallennetaan tehtävä
    cy.get('#save-btn').click();

    // Tarkistetaan, että tehtävä näkyy listassa
    cy.get('#task-list .task').should('have.length', 1);

    // Tarkistetaan tehtävän otsikko ja kuvaus
    cy.get('#task-list .task').first().within(() => {
      cy.get('.title').should('contain', 'Testitehtävä');
      cy.get('.desc').should('contain', 'Tämä on testitehtävän kuvaus');
    });

    // Tarkistetaan, että tehtävä tallentui LocalStorageen
    cy.window().then((win) => {
      const tasks = JSON.parse(win.localStorage.getItem('todo_tasks_v1'));

      expect(tasks).to.have.length(1);
      expect(tasks[0].topic).to.equal('Testitehtävä');
      expect(tasks[0].description).to.equal('Tämä on testitehtävän kuvaus');

    });

  });

  it('poistaa tehtävän listasta', () => {

    // Luodaan ensin poistettava tehtävä
    cy.get('#topic').type('Poistettava tehtävä');
    cy.get('#description').type('Tämä tehtävä poistetaan');
    cy.get('#save-btn').click();

    // Tarkistetaan, että tehtävä luotiin
    cy.get('#task-list .task').should('have.length', 1);

    // Poistetaan tehtävä
    cy.get('#task-list .task').first().within(() => {
      cy.get('button[data-action="delete"]').click();
    });

    // Tarkistetaan, että tehtävä poistui listasta
    cy.get('#task-list .task').should('have.length', 0);

    // Tarkistetaan, että tehtävä poistui LocalStoragesta
    cy.window().then((win) => {
      const tasks = JSON.parse(win.localStorage.getItem('todo_tasks_v1'));
      expect(tasks).to.have.length(0);
    });

  });

  it('muokkaa olemassa olevan tehtävän tietoja', () => {

    // Luodaan ensin tehtävä
    cy.get('#topic').type('Vanha otsikko');
    cy.get('#description').type('Vanha kuvaus');
    cy.get('#save-btn').click();

    // Avataan tehtävän muokkaus
    cy.get('#task-list .task').first().within(() => {
      cy.get('button[data-action="edit"]').click();
    });

    // Tarkistetaan, että vanhat tiedot näkyvät lomakkeessa
    cy.get('#topic').should('have.value', 'Vanha otsikko');
    cy.get('#description').should('have.value', 'Vanha kuvaus');

    // Muutetaan tehtävän tietoja
    cy.get('#topic').clear().type('Uusi otsikko');
    cy.get('#description').clear().type('Uusi kuvaus');

    // Tallennetaan muutokset
    cy.get('#save-btn').click();

    // Tarkistetaan, että uudet tiedot näkyvät tehtävälistassa
    cy.get('#task-list .task').first().within(() => {
      cy.get('.title').should('contain', 'Uusi otsikko');
      cy.get('.desc').should('contain', 'Uusi kuvaus');
    });

    // Tarkistetaan, että muutokset tallentuivat LocalStorageen
    cy.window().then((win) => {
      const tasks = JSON.parse(win.localStorage.getItem('todo_tasks_v1'));

      expect(tasks).to.have.length(1);
      expect(tasks[0].topic).to.equal('Uusi otsikko');
      expect(tasks[0].description).to.equal('Uusi kuvaus');
    });

  });
// Tarkistetaan, että tehtävän tila voidaan merkitä tehdyksi ja takaisin keskeneräiseksi
  it('merkitsee tehtävän tehdyksi ja palauttaa sen keskeneräiseksi', () => {

    // Luodaan uusi tehtävä
    cy.get('#topic').type('Valmistuva tehtävä');
    cy.get('#description').type('Testataan tehtävän valmistumista');
    cy.get('#save-btn').click();

    // Merkitään tehtävä tehdyksi
    cy.get('#task-list .task').first().within(() => {
      cy.get('button[data-action="complete"]').click();
    });

    // Tarkistetaan, että tehtävä on merkitty tehdyksi
    cy.get('#task-list .task').first()
      .should('have.class', 'done');

    // Tarkistetaan LocalStoragesta valmistumistieto
    cy.window().then((win) => {
      const tasks = JSON.parse(win.localStorage.getItem('todo_tasks_v1'));
      expect(tasks[0].completed).to.equal(true);
    });

    // Perutaan valmistumismerkintä
    cy.get('#task-list .task').first().within(() => {
      cy.get('button[data-action="complete"]').click();
    });

    // Tarkistetaan, että tehtävä on jälleen keskeneräinen
    cy.get('#task-list .task').first()
      .should('not.have.class', 'done');

    cy.window().then((win) => {
      const tasks = JSON.parse(win.localStorage.getItem('todo_tasks_v1'));
      expect(tasks[0].completed).to.equal(false);
    });

  });

  it('suodattaa tehtävät valitun prioriteetin mukaan', () => {
    // Luodaan Low-prioriteetin tehtävä
    cy.get('#topic').type('Low tehtävä');
    cy.get('#priority').select('low');
    cy.get('#save-btn').click();

    // Luodaan Medium-prioriteetin tehtävä
    cy.get('#topic').type('Medium tehtävä');
    cy.get('#priority').select('medium');
    cy.get('#save-btn').click();

    // Luodaan High-prioriteetin tehtävä
    cy.get('#topic').type('High tehtävä');
    cy.get('#priority').select('high');
    cy.get('#save-btn').click();

    // Valitaan Low-suodatus
    cy.get('#priority-filters')
      .contains('button', 'Low')
      .click();

    cy.get('#task-list .task').should('have.length', 1);
    cy.contains('#task-list .title', 'Low tehtävä').should('be.visible');

    // Valitaan Medium-suodatus
    cy.get('#priority-filters')
      .contains('button', 'Medium')
      .click();

    cy.get('#task-list .task').should('have.length', 1);
    cy.contains('#task-list .title', 'Medium tehtävä').should('be.visible');

    // Valitaan High-suodatus
    cy.get('#priority-filters')
      .contains('button', 'High')
      .click();

    cy.get('#task-list .task').should('have.length', 1);
    cy.contains('#task-list .title', 'High tehtävä').should('be.visible');
  });

  it('poistaa prioriteettisuodatuksen ja näyttää kaikki tehtävät', () => {
    // Luodaan kolme eri prioriteetin tehtävää
    cy.get('#topic').type('Low tehtävä');
    cy.get('#priority').select('low');
    cy.get('#save-btn').click();

    cy.get('#topic').type('Medium tehtävä');
    cy.get('#priority').select('medium');
    cy.get('#save-btn').click();

    cy.get('#topic').type('High tehtävä');
    cy.get('#priority').select('high');
    cy.get('#save-btn').click();

    // Suodatetaan High-tehtävät
    cy.get('#priority-filters')
      .contains('button', 'High')
      .click();

    cy.get('#task-list .task').should('have.length', 1);

    // Poistetaan suodatus Kaikki-napilla
    cy.get('#priority-filters')
      .contains('button', 'Kaikki')
      .click();

    // Kaikki kolme tehtävää näkyvät jälleen
    cy.get('#task-list .task').should('have.length', 3);
  });
});
