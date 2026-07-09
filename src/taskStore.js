import fs from "fs/promises";

// Vi bruger en lokal JSON-fil som simpel database.
// Det gør eksemplet let at forstå, før vi senere kobler databaser eller API'er på.
const TASK_FILE = new URL("../data/tasks.json", import.meta.url);

export async function getAllTasks() {
    // Læs filen som tekst
    const fileContent = await fs.readFile(TASK_FILE, "utf-8");

    // Konverter JSON-tekst til JavaScript-objekter
    return JSON.parse(fileContent);
}

async function saveTasks(tasks) {
    // Gem tasks pænt formateret, så filen er let at læse
    await fs.writeFile(TASK_FILE, JSON.stringify(tasks, null, 2));
}

export async function addTask({ title, priority }) {
    const tasks = await getAllTasks();

    // Find næste id.
    // Hvis listen er tom, starter vi med id 1.
    const nextId =
        tasks.length === 0
            ? 1
            : Math.max(...tasks.map((task) => task.id)) + 1;

    const newTask = {
        id: nextId,
        title,
        priority,
        done: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);

    // Her ændrer vi data.
    // Derfor passer denne funktion som MCP tool og ikke som resource.
    await saveTasks(tasks);

    return newTask;
}