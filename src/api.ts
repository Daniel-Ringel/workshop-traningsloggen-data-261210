// Här hämtar du data. Följ stegen i README.
//
// Steg 1: skriv fetchJson<T>(url: string): Promise<T>.
// Steg 4: ändra den till fetchJson<T>(url: string, parse: (data: unknown) => T): Promise<T>.

export const fetchJson = async <T>(url: string): Promise<T> => {
  // 1. Hämta url med fetch och spara svaret i en variabel som heter response
  const response = await fetch(url);
  // 2. Om response INTE är ok: kasta ett fel
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  // 3. Annars: returnera response.json()
  return response.json() as Promise<T>;
};
