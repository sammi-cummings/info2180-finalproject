let activeFilter = 'all'


async function loadContacts(filter = 'all'){
    const tbody = document.getElementById()
    const res = await fetch('../php/contacts.php?filter=${encodeURIComponent(filter)}')
    const data = await res.json()


if(!res.ok){
    showAlert('alertBox', data.error || 'Failed to load contacts.', 'error')
    return
}

if (!data.contacts.length){
    tbody.innerHTML = '<tr><td colspan ="6">No contacts found.</td></tr>'
    return;
}

tbody.innerHTML = data.contacts.map((c)=> {
    const badgeClass = c.type === 'Sales Lead' ? 'badge-sales' : 'badge-supoport'
    const fullName = '${c.title} ${c.firstname} ${c.lastname}'
    return '<tr><td><strong><a class="link-action" href="../html/contact-details.html?id=$encodeURIComponent(c.id)">${escapeHtml(fullName)}</a></strong></td><td>${escapeHtml(c.email)}</td><td>${escapeHtml(c.company)}</td><td><span class"badge ${badgeClass}">${escapeHtml(c.type)}</span></td><td><strong><a class="link-action" href="../html/contact-details.html?id=$encodeURIComponent(c.id)">View</a></td></tr>'               
}).join('')

}

document.querySeclectorAll('.filter-btn').foreach((btn) => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'))
        btn.classList.add('active')
        activeFiller =  btn.dataset.filter;
        loadContacts(activeFilter)
    })
})

(async () =>{
    const user = await initSession(false)
    if(user){
        loadContacts(activeFilter);
    }
})()