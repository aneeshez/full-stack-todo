
let inputBox = document.getElementById("input-value");
let descBox = document.getElementById("desc-value");
let saveButton = document.getElementById("save-button");
let list = document.getElementById("task-list");

let editId = -1;

const API = "http://127.0.0.1:8000/api/tasks/";

saveButton.addEventListener("click", addTask);
inputBox.addEventListener("keypress" ,function(event) {
    if (event.key === 'Enter')
    {
        addTask(event)
    }
})

// ADD TASK / UPDATE TASK
async function addTask(e) {
    e.preventDefault();

    let inputValue = inputBox.value.trim();
    let descValue = descBox.value.trim();

    if (inputValue !== "") {
        try {
            const response = await fetch(
                editId !== -1 ? `${API}${editId}/` : API,
                {
                    method: editId !== -1 ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        title: inputValue,
                        description: descValue
                    })
                }
            );

            if (response.ok) {
                inputBox.value = "";
                descBox.value = "";
                editId = -1;
                saveButton.innerText = "Save";

                displayTasks();
            } else {
                const errorData = await response.json();
                console.error("Django validation error:", errorData);
            }

        } catch (error) {
            console.error("Error saving task:", error);
        }
    }
}


// CREATE TASK ELEMENT
function createTaskElement(task) {

    let li = document.createElement("li");

    let span = document.createElement("span");
    let p = document.createElement("p");

    let editButton = document.createElement("button");
    let deleteButton = document.createElement("button");

    span.innerText = task.title;
    p.innerText = task.description || "";

    editButton.innerText = "Edit";
    deleteButton.innerText = "Delete";

    editButton.classList.add("edit-button");
    deleteButton.classList.add("delete-button");

    li.appendChild(span);
    li.appendChild(p);
    li.appendChild(editButton);
    li.appendChild(deleteButton);

    list.appendChild(li);

    // DELETE
    deleteButton.addEventListener("click", () => {
        deleteTask(task.id);
    });

    // EDIT
    editButton.addEventListener("click", () => {
        editTask(task.id, task.title, task.description);
    });
}


// DISPLAY TASKS
async function displayTasks() {

    try {
        const res = await fetch(API);

        if (res.ok) {

            const tasks = await res.json();

            console.log("Tasks from server:", tasks);

            list.innerHTML = "";

            tasks.forEach(task => {
                createTaskElement(task);
            });

        } else {
            console.error("Failed to fetch tasks:", res.status);
        }

    } catch (error) {
        console.error("Network error fetching tasks:", error);
    }
}


// DELETE TASK
async function deleteTask(id) {

    try {
        const response = await fetch(`${API}${id}/`, {
            method: "DELETE"
        });

        if (response.ok || response.status === 204) {
            displayTasks();
        } else {
            console.error("Failed to delete task:", response.status);
        }

    } catch (error) {
        console.error("Error deleting task:", error);
    }
}


// EDIT TASK
function editTask(id, currentTitle, currentDescription) {

    inputBox.value = currentTitle;
    descBox.value = currentDescription || "";

    editId = id;

    saveButton.innerText = "Update";
}


// INITIAL LOAD
displayTasks();
