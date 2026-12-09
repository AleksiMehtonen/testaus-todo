// Tuodaan Vitestistä testien tekemiseen tarvittavat työkalut
import { describe, it, expect, beforeEach } from 'vitest';

// Tuodaan sovelluksen tehtävien käsittelyyn liittyvät funktiot testattavaksi.
import {
  createTask,
  updateTask,
  toggleTaskCompletion,
  sortTasks,
  escapeHtml,
  statusLabel,
  loadTasks,
  saveTasks
} from '../public/taskStore.js';

// Kootaan tehtävien käsittelyyn liittyvät testit yhteen.
describe('Tehtävien käsittely', () => {


    // Tyhjennetään localStorage ennen jokaista testiä, jotta testit eivät vaikuta toisiinsa.
  beforeEach(() => {
    localStorage.clear();
  });

  it('luo uuden tehtävän oikein', () => {
    const tehtava = createTask({
      topic: 'Testaussuunnitelma',
      priority: 'high',
      status: 'todo',
      description: 'Kirjoitetaan testaussuunnitelma'
    }, 1000);

    // Tarkistetaan, että tehtävän tiedot ovat oikein
    expect(tehtava.topic).toBe('Testaussuunnitelma');
    expect(tehtava.priority).toBe('high');
    expect(tehtava.completed).toBe(false);
    expect(tehtava.createdAt).toBe(1000);
    expect(tehtava.updatedAt).toBe(1000);
    expect(tehtava.id).toBeTruthy();
  });

  // Tarkistetaan, että tehtävän tiedot päivittyvät oikein
  it('päivittää olemassa olevan tehtävän tietoja', () => {
    const vanhaTehtava = {
      id: '1',
      topic: 'Vanha otsikko',
      priority: 'low',
      status: 'todo',
      description: 'Vanha kuvaus',
      completed: false,
      createdAt: 1000,
      updatedAt: 1000
    };

    // Päivitetään tehtävän tiedot ja asetetaan uusi päivämäärä
    const paivitetty = updateTask(vanhaTehtava, {
      topic: 'Uusi otsikko',
      priority: 'high',
      status: 'todo',
      description: 'Uusi kuvaus'
    }, 2000);
    expect(paivitetty.topic).toBe('Uusi otsikko');
    expect(paivitetty.priority).toBe('high');
    expect(paivitetty.description).toBe('Uusi kuvaus');
    expect(paivitetty.updatedAt).toBe(2000);
  });
  // Tarkistetaan, että tehtävän tila vaihtuu oikein tehdyksi ja takaisin keskeneräiseksi
  it('merkitsee tehtävän tehdyksi ja takaisin keskeneräiseksi', () => {
    const tehtava = {
      id: '1',
      status: 'todo',
      completed: false,
      updatedAt: 1000
    };

    const tehty = toggleTaskCompletion(tehtava, 2000);

    expect(tehty.completed).toBe(true);
    expect(tehty.status).toBe('done');

    const keskenerainen = toggleTaskCompletion(tehty, 3000);

    expect(keskenerainen.completed).toBe(false);
    expect(keskenerainen.status).toBe('todo');
  });
  // Tarkistetaan, että tehtävät järjestetään oikein: keskeneräiset ensin, sitten tehdyt.
  it('järjestää keskeneräiset tehtävät ennen tehtyjä', () => {
    const tehtavat = [
      { id: '1', completed: true, priority: 'high', createdAt: 3000 },
      { id: '2', completed: false, priority: 'low', createdAt: 1000 },
      { id: '3', completed: false, priority: 'high', createdAt: 2000 }
    ];

    const jarjestetyt = sortTasks(tehtavat);

    expect(jarjestetyt.map(t => t.id)).toEqual(['3', '2', '1']);
  });
  // Tarkistetaan, että HTML-erikoismerkit muunnetaan turvalliseen muotoon
  it('muuttaa HTML-erikoismerkit turvalliseen muotoon', () => {
    const tulos = escapeHtml('<testi> "hei"');

    expect(tulos).toBe('&lt;testi&gt; &quot;hei&quot;');
  });
  // Tarkistetaan, että tehtävän tila palauttaa oikean tekstin
  it('palauttaa tehtävän tilaa vastaavan tekstin', () => {
    expect(statusLabel('todo')).toBe('To do');
    expect(statusLabel('in-progress')).toBe('In progress');
    expect(statusLabel('blocked')).toBe('Blocked');
    expect(statusLabel('done')).toBe('Done');
  });
  // Tarkistetaan, että tehtävät tallennetaan ja ladataan oikein localStoragesta
  it('tallentaa ja lataa tehtävät localStoragesta', () => {
    const tehtavat = [
      { id: '1', topic: 'Testitehtävä' }
    ];

    saveTasks(tehtavat);

    expect(loadTasks()).toEqual(tehtavat);
  });
  // Tarkistetaan, että tyhjä lista palautetaan, jos tallennuksessa ei ole tehtäviä
  it('palauttaa tyhjän listan, jos tallennuksessa ei ole tehtäviä', () => {
    expect(loadTasks()).toEqual([]);
  });
// Tarkistetaan, että tyhjä lista palautetaan, jos tallennettu tieto ei ole kelvollista JSON-muotoa
  it('palauttaa tyhjän listan, jos tallennettu tieto ei ole kelvollista JSON-muotoa', () => {
    localStorage.setItem('todo_tasks_v1', 'virheellinen tieto');

    expect(loadTasks()).toEqual([]);
  });

});
