// This is the main entry point of our script.
// The 'DOMContentLoaded' event ensures that our JavaScript code only runs
// after the entire HTML document has been loaded and is ready.
document.addEventListener('DOMContentLoaded', () => {
    
    // --- Element Selection ---
    // We grab all the necessary HTML elements from the page and store them in constants.
    // This is more efficient than searching for them every time we need them.
    const form = document.getElementById('registrationForm');
    const studentList = document.getElementById('studentList'); // This is the <tbody> of our table.
    const studentIndexInput = document.getElementById('studentIndex');
    const toast = document.getElementById('toast');
    
    // Grabbing all the input fields from the form.
    const studentNameInput = document.getElementById('studentName');
    const studentIDInput = document.getElementById('studentID');
    const emailIDInput = document.getElementById('emailID');
    const contactNoInput = document.getElementById('contactNo');

    // --- Data Management ---
    // We'll store our student data in this array.
    // We try to load any existing students from the browser's localStorage.
    // If there's nothing saved, we start with an empty array.
    let students = JSON.parse(localStorage.getItem('students')) || [];

    // --- Core Functions ---

    /**
     * This function is responsible for displaying the student data in the HTML table.
     * It loops through the `students` array and creates a new table row for each student.
     */
    const renderStudents = () => {
        // First, clear the table to prevent duplicate entries before re-drawing it.
        studentList.innerHTML = ''; 

        // If there are no students, display a friendly message in the table.
        if (students.length === 0) {
            studentList.innerHTML = `<tr><td colspan="5" style="text-align:center;">No students registered yet.</td></tr>`;
            return; // Stop the function here if there's nothing to display.
        }

        // For each student in our array, create a new table row.
        students.forEach((student, index) => {
            const row = document.createElement('tr');
            // We add a 'data-index' attribute to the row. This is a clean way to keep track
            // of which student this row corresponds to, which is useful for editing and deleting.
            row.setAttribute('data-index', index); 
            
            // Use a template literal to build the HTML for the cells inside the row.
            row.innerHTML = `
                <td>${student.name}</td>
                <td>${student.id}</td>
                <td>${student.email}</td>
                <td>${student.contact}</td>
                <td>
                    <button class="action-btn edit-btn">Edit</button>
                    <button class="action-btn delete-btn">Delete</button>
                </td>
            `;
            // Finally, add the newly created row to the table body.
            studentList.appendChild(row);
        });
    };

    /**
     * Saves the current 'students' array into the browser's localStorage.
     * We use JSON.stringify to convert the array into a string, which is how localStorage stores data.
     */
    const saveToLocalStorage = () => {
        localStorage.setItem('students', JSON.stringify(students));
    };

    /**
     * A helper function to clear the form fields and reset the submit button's text.
     * This is useful after a student has been added or updated.
     */
    const resetForm = () => {
        form.reset();
        studentIndexInput.value = ''; // Clear the hidden index field.
        form.querySelector('.submit-btn').textContent = 'Register Student';
        clearErrors();
    };

    /**
     * Displays a pop-up "toast" notification at the top of the page.
     * @param {string} message The text to display in the notification.
     * @param {string} type 'success' or 'error', which controls the color of the toast.
     */
    const showToast = (message, type) => {
        toast.textContent = message;
        toast.className = `toast show ${type}`; // Add 'show' to make it visible.
        
        // After 3 seconds, remove the 'show' class to hide the toast with a fade-out effect.
        setTimeout(() => {
            toast.className = toast.className.replace('show', '');
        }, 3000);
    };

    /**
     * Checks all form fields to make sure the data is valid before saving.
     * @returns {boolean} Returns true if the form is valid, false otherwise.
     */
    const validateForm = () => {
        let isValid = true;
        clearErrors(); // Start by clearing any old error messages.

        // --- Validation Rules using Regular Expressions (regex) ---
        // Name: Must only contain letters and spaces.
        if (studentNameInput.value.trim() === '' || !/^[a-zA-Z\s]+$/.test(studentNameInput.value.trim())) {
            showError(studentNameInput, 'Name is required and must contain only letters.');
            isValid = false;
        }
        // Student ID: Must only contain numbers.
        if (studentIDInput.value.trim() === '' || !/^\d+$/.test(studentIDInput.value.trim())) {
            showError(studentIDInput, 'Student ID is required and must contain only numbers.');
            isValid = false;
        }
        // Email: Must be in a valid email format.
        if (emailIDInput.value.trim() === '' || !/^\S+@\S+\.\S+$/.test(emailIDInput.value.trim())) {
            showError(emailIDInput, 'A valid email address is required.');
            isValid = false;
        }
        // Contact No: Must be numbers only and at least 10 digits long.
        if (contactNoInput.value.trim() === '' || !/^\d{10,}$/.test(contactNoInput.value.trim())) {
            showError(contactNoInput, 'Contact number is required and must be at least 10 digits.');
            isValid = false;
        }

        // --- Duplicate ID Check ---
        const currentId = studentIDInput.value.trim();
        const currentIndex = studentIndexInput.value; // This will be empty for new students.
        
        // The .some() method checks if at least one student in the array meets our condition.
        const isDuplicate = students.some((student, index) => {
            // The condition: the ID matches, AND we're not just comparing the student to itself during an update.
            return student.id === currentId && index.toString() !== currentIndex;
        });

        if (isDuplicate) {
            showError(studentIDInput, 'This Student ID already exists.');
            isValid = false;
        }
        
        return isValid;
    };
    
    // --- Event Listeners ---
    // This is where we make the page interactive.

    // Listen for the 'submit' event on our form.
    form.addEventListener('submit', (e) => {
        e.preventDefault(); // This stops the browser from refreshing the page on submit.

        // If the form data isn't valid, show a toast and stop right here.
        if (!validateForm()) {
            showToast('Please correct the errors in the form.', 'error');
            return;
        }
        
        const index = studentIndexInput.value;
        const studentData = {
            name: studentNameInput.value.trim(),
            id: studentIDInput.value.trim(),
            email: emailIDInput.value.trim(),
            contact: contactNoInput.value.trim()
        };

        // If the hidden index input has a value, it means we are editing an existing student.
        if (index) {
            students[index] = studentData; // Update the student at that index.
            showToast('Student record updated successfully!', 'success');
        } else { // Otherwise, it's a new student.
            students.push(studentData); // Add the new student to our array.
            showToast('Student registered successfully!', 'success');
        }
        
        saveToLocalStorage(); // Save the updated array to localStorage.
        renderStudents(); // Re-draw the table with the new data.
        resetForm(); // Clear the form for the next entry.
    });

    /**
     * This is a more advanced and efficient technique called "Event Delegation".
     * Instead of adding a separate event listener to every single edit and delete button,
     * we add just ONE listener to their parent (the table body).
     * This listener catches all clicks inside it and then checks if the click was on a button we care about.
     */
    studentList.addEventListener('click', (e) => {
        // Find the closest parent `<tr>` (table row) of whatever was clicked.
        const row = e.target.closest('tr');
        if (!row) return; // If the click wasn't inside a row, do nothing.

        // Get the index we stored in the 'data-index' attribute of the row.
        const index = row.dataset.index;

        // If the clicked element has the 'edit-btn' class...
        if (e.target.classList.contains('edit-btn')) {
            const student = students[index];
            // Populate the form with this student's data.
            studentNameInput.value = student.name;
            studentIDInput.value = student.id;
            emailIDInput.value = student.email;
            contactNoInput.value = student.contact;
            // Store the student's index in the hidden input to track that we are in "edit mode".
            studentIndexInput.value = index;
            form.querySelector('.submit-btn').textContent = 'Update Student';
            studentNameInput.focus(); // Move the cursor to the first input field for a better UX.
        }

        // If the clicked element has the 'delete-btn' class...
        if (e.target.classList.contains('delete-btn')) {
            // Show a confirmation dialog before deleting.
            if (confirm('Are you sure you want to delete this record?')) {
                students.splice(index, 1); // Remove one element at the specified index.
                saveToLocalStorage();
                renderStudents();
                showToast('Student record deleted.', 'success');
                // If we deleted the student we were currently editing, reset the form.
                if (studentIndexInput.value === index) {
                    resetForm();
                }
            }
        }
    });
    
    // --- UI Helper Functions ---
    
    // A function to display an error message for a specific input field.
    const showError = (input, message) => {
        const inputGroup = input.parentElement;
        inputGroup.classList.add('error'); // This class adds the red border.
        const errorElement = inputGroup.querySelector('.error-message');
        errorElement.textContent = message;
    };

    // This function removes all error messages and red borders from the form.
    const clearErrors = () => {
        document.querySelectorAll('.input-group.error').forEach(group => {
            group.classList.remove('error');
            group.querySelector('.error-message').textContent = '';
        });
    };
    
    // --- Initial Load ---
    // Finally, we call renderStudents() once when the page first loads
    // to display any data that was saved in localStorage.
    renderStudents();
});