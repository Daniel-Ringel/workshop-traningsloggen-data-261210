// Startpunkten: hittar elementen, håller listan och kopplar ihop allt.
import './style.css';
import type { Filter, Workout, WorkoutType } from './types.ts';
import {
  addWorkout,
  createWorkout,
  filterByType,
  longestWorkout,
  removeWorkout,
  totalMinutes,
} from './workouts.ts';
import { renderSummary, renderWorkout } from './render.ts';
import { fetchJson } from './api.ts';

// querySelector med ett id ger Element | null. as lovar vilket slags element det är,
// och if-satsen tar hand om null. instanceof hade kontrollerat på riktigt, men det är inte dagens fokus.
const form = document.querySelector('#workout-form') as HTMLFormElement | null;
const typeInput = document.querySelector('#type') as HTMLSelectElement | null;
const minutesInput = document.querySelector('#minutes') as HTMLInputElement | null;
const dateInput = document.querySelector('#date') as HTMLInputElement | null;
const filter = document.querySelector('#filter') as HTMLSelectElement | null;
const list = document.querySelector('#workout-list') as HTMLUListElement | null;
const summary = document.querySelector('#summary') as HTMLParagraphElement | null;
const status = document.querySelector('#status') as HTMLParagraphElement | null;

if (!form || !typeInput || !minutesInput || !dateInput || !filter || !list || !summary || !status) {
  throw new Error('Hittar inte alla element i index.html');
}

// Steg 1: hämta passen från /workouts.json i stället för att börja med en tom lista.
let workouts: Workout[] = [];

const update = (): void => {
  const visible = filterByType(workouts, filter.value as Filter);
  list.replaceChildren(...visible.map((workout) => renderWorkout(workout, remove)));
  renderSummary(summary, totalMinutes(visible), longestWorkout(visible));
};

const remove = (id: string): void => {
  workouts = removeWorkout(workouts, id);
  update();
};

form.addEventListener('submit', (event) => {
  event.preventDefault();
  // Buggen i JS-versionen: .value är alltid en sträng, så totalen blev '0' + '30' + '45' = '03045'.
  // createWorkout kräver minutes: number, så TypeScript tvingar fram Number().
  const workout = createWorkout(
    typeInput.value as WorkoutType,
    Number(minutesInput.value),
    dateInput.value,
  );
  workouts = addWorkout(workouts, workout);
  form.reset();
  update();
});

filter.addEventListener('change', update);

const load = async (url: string): Promise<void> => {
  // 1. Sätt status.textContent till 'Laddar träningspassen...'
  status.textContent = 'Laddar träningspassen...';
  // 2. Hämta passen med fetchJson<Workout[]>(url)
  //    Kom ihåg await. Spara resultatet i workouts (den finns redan, skriv inte let)
  const data = await fetchJson<Workout[]>(url);
  // 3. Sätt status.textContent till hur många pass som laddades
  //    Tips: workouts.length ger antalet
  workouts = data;
  status.textContent = `Laddade ${workouts.length} träningspass.`;

  // 4. Anropa update()
  update();
};

void load('/workouts-trasig.json');
