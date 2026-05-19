const addbtn = document.querySelector('#add')
const dialog = document.querySelector('#add-dialog')
const create = document.querySelector('#create-form')
const cancel = document.querySelector('#cancel-form')
const tableBody = document.querySelector('#t-body')

const title = document.querySelector('#title-input')
const genre = document.querySelector('#genre-input')
const director = document.querySelector('#director-input')
const release_year = document.querySelector('#releaseyear-input')
const runtime = document.querySelector('#runtime-input')

const search = document.querySelector('#search')
const header_genre = document.querySelector('#gener-filter')

let is_editing = false
let editMovieID = null
let totalPages = 1
let searchValue = ''
let genreValue = ''
let page = 1

const API_URL = 'http://localhost:3000/api/movies'



// ======================
// GET MOVIES
// ======================

const getAllMovies = () => {

    let url = `${API_URL}?limit=5&page=${page}`

    if (searchValue) {
        url += `&search=${encodeURIComponent(searchValue)}`
    }

    if (genreValue) {
        url += `&genre=${encodeURIComponent(genreValue)}`
    }

    fetch(url)
        .then(res => res.json())
        .then(result => {

            totalPages = result.totalPages || 1

            document.querySelector('#page-number').innerHTML = page

            showAllMovies(result)
        })
}



// ======================
// PAGINATION
// ======================

document.querySelector('#prev').addEventListener('click', () => {

    if (page > 1) {
        page--
        getAllMovies()
    }
})

document.querySelector('#next').addEventListener('click', () => {

    if (page < totalPages) {
        page++
        getAllMovies()
    }
})



// ======================
// OPEN MODAL
// ======================

addbtn.addEventListener('click', () => {

    resetForm()

    is_editing = false
    editMovieID = null

    dialog.showModal()
})



// ======================
// CREATE / UPDATE
// ======================

create.addEventListener('click', (e) => {

    e.preventDefault()

    if (
        !title.value ||
        !genre.value ||
        !director.value ||
        !release_year.value ||
        !runtime.value
    ) {
        alert('Please fill all fields')
        return
    }

    const payload = {
        title: title.value.trim(),
        genre: genre.value.trim(),
        director: director.value.trim(),
        release_year: Number(release_year.value),
        runtime_minutes: Number(runtime.value),
    }

    let method = 'POST'
    let url = API_URL

    if (is_editing) {
        method = 'PUT'
        url = `${API_URL}/${editMovieID}`
    }

    fetch(url, {
        method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    })
        .then(res => res.json())
        .then(result => {

            if (result.status === 'success') {

                dialog.close()

                resetForm()

                is_editing = false
                editMovieID = null

                getAllMovies()

            } else {
                alert(result.message || 'Something went wrong')
            }
        })
})



// ======================
// CANCEL
// ======================

cancel.addEventListener('click', (e) => {

    e.preventDefault()

    dialog.close()

    resetForm()
})



// ======================
// SEARCH
// ======================

search.addEventListener('input', () => {

    searchValue = search.value.trim()

    page = 1

    getAllMovies()
})



// ======================
// FILTER
// ======================

header_genre.addEventListener('change', () => {

    genreValue = header_genre.value

    page = 1

    getAllMovies()
})



// ======================
// SHOW ALL MOVIES
// ======================

const showAllMovies = (data) => {

    tableBody.innerHTML = ''

    if (!data.data || data.data.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="7">No movies found</td>
            </tr>
        `

        return
    }

    data.data.forEach(showMovie)
}



// ======================
// SHOW MOVIE
// ======================

const showMovie = (movie) => {

    const movietr = document.createElement('tr')

    movietr.innerHTML = `
        <th scope="row">${movie.title}</th>
        <td>${movie.genre}</td>
        <td>${movie.director}</td>
        <td>${movie.release_year}</td>
        <td>${movie.runtime_minutes} mins</td>
        <td>${movie.is_featured ? 'Yes' : 'No'}</td>
        <td>
            <button class="edit">Edit</button>
            <button class="delete">Delete</button>

            ${movie.is_featured
            ? `<button class="remove_featured">Remove Featured</button>`
            : `<button class="mark_featured">Mark Featured</button>`
        }
        </td>
    `

    tableBody.appendChild(movietr)



    // ======================
    // EDIT
    // ======================

    movietr.querySelector('.edit').addEventListener('click', () => {

        title.value = movie.title
        genre.value = movie.genre
        director.value = movie.director
        release_year.value = movie.release_year
        runtime.value = movie.runtime_minutes

        is_editing = true
        editMovieID = movie.id

        dialog.showModal()
    })



    // ======================
    // DELETE
    // ======================

    movietr.querySelector('.delete').addEventListener('click', () => {

        const confirmDelete = confirm(`Delete "${movie.title}" ?`)

        if (!confirmDelete) return

        fetch(`${API_URL}/${movie.id}`, {
            method: 'DELETE'
        })
            .then(res => res.json())
            .then(result => {

                if (result.status === 'success') {
                    getAllMovies()
                }
            })
    })



    // ======================
    // MARK FEATURED
    // ======================

    const markBtn = movietr.querySelector('.mark_featured')

    if (markBtn) {

        markBtn.addEventListener('click', () => {

            fetch(`${API_URL}/${movie.id}/featured`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    is_featured: true
                })
            })
                .then(res => res.json())
                .then(() => {
                    getAllMovies()
                })
        })
    }



    // ======================
    // REMOVE FEATURED
    // ======================

    const removeBtn = movietr.querySelector('.remove_featured')

    if (removeBtn) {

        removeBtn.addEventListener('click', () => {

            fetch(`${API_URL}/${movie.id}/featured`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    is_featured: false
                })
            })
                .then(res => res.json())
                .then(() => {
                    getAllMovies()
                })
        })
    }
}



// ======================
// RESET FORM
// ======================

const resetForm = () => {

    title.value = ''
    genre.value = ''
    director.value = ''
    release_year.value = ''
    runtime.value = ''
}



// ======================
// INITIAL LOAD
// ======================

getAllMovies()