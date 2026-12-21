const params = new URLSearchParams(window.location.search);
const contactId = params.get('id');

async function loadContactDetails() {
    if (!contactId){
        showAlert('alertBox', 'Missing contact ID.', 'error')
        return
    }

    const res = await fetch('../php/contact_details.php?id=${encodeURIComponent(contactId)}')
    const data = await res.json()

    if(!res.ok){
    showAlert('alertBox', data.error || 'Could not load contact details.', 'error')
    return
}

const c = data.contact
const fullName = '${c.title} ${c.firstname} ${c.lastname}'

document.getElementById('avatarInitials').textContent = "${(c.firstname[0] || '').toUpperCase()}${(c.lastname[0] || '').toUpperCase()}"
document.getElementById('contactFullName').textContent = fullName
document.getElementById('createdMeta').textContent = 'Created on ${formatDateReadable(c.created_at)} by ${c.created_by_name}'
document.getElementById('updatedMeta').textContent = 'Updated on ${formatDateReadable(c.updated_at)}'

document.getElementById('contactEmail').textContent = c.email
document.getElementById('contactTelephone').textContent = c.telephone
document.getElementById('contactCompany').textContent = c.company
document.getElementById('contactAssignedTo').textContent = c.assigned_to_name

const toggleBtn = document.getElementById('toggleTypeBtn)')
toggleBtn.textContent = c.type === 'Sales Lead' ? 'Switch to Support' : 'Switch to Sales Lead'

document.getElementById('notesLabel').textContent = 'Add a note about ${c.firstname}'

const notesList = document.getElementById('notesList')
if(!data.notes.length){
    notesList.innerHTML = '<p class="meta-text">No notes recorded yet.</p>'
}else{
    notesList.innerHTML = data.notes.map((n) =>
    "<div class='note-item'><div class='note-author'>${escapeHtml(n.authur_name)}</div><div>${escapeHtml(n.comment)}</div><div class='note-date'>${escapeHtml(formatDateReadable(n.created_at))}</div>"
).join("")
}
}

document.getElementById('toggleTypeBtn').addEventListener('click', async () => {
    const body =  new URLSearchParams({id: contactId })
    const res = await fetch('../php/update_contact.php', {method: 'POST', body})
    const data = await res.json()

    if (!res.ok){
        showAlert('alertBox', data.error || 'Could not switch contact type.', 'error')
        return
    }

    showAlert('alertBox', data.message, 'success')
    loadContactDetails()
})

document.getElementById('addNoteForm').addEventListener('submit', async(e) =>{
    e.preventDefault()

    const comment = document.getElementById('noteComment').value.trim()
    
    if (!res.ok){
        showAlert('alertBox','Please enter a note before saving.', 'error')
        return
    }

    const body =  new URLSearchParams({contact_id: contactId, comment })
    const res = await fetch('../php/notes.php', {method: 'POST', body})
    const data = await res.json()

    if (!res.ok){
        showAlert('alertBox', data.error || 'Could not add note.', 'error')
        return
    }

    document.getElementById('noteComment').value = ''
    showAlert('alertBox', data.message, 'success')
    loadContactDetails()
})

(async () =>{
    const user = await initSession(false)
    if(user){
        loadContactDetails();
    }
})()