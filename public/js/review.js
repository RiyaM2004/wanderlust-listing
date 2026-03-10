document.querySelectorAll('.review-actions').forEach(actionBox => {

    const likeBtn = actionBox.querySelector('.like-btn');
    const dislikeBtn = actionBox.querySelector('.dislike-btn');
    const heartBtn = actionBox.querySelector('.heart-btn');

    const likeIcon = likeBtn.querySelector('i');
    const dislikeIcon = dislikeBtn.querySelector('i');
    const heartIcon = heartBtn.querySelector('i');

    // LIKE
    likeBtn.addEventListener('click', () => {

        // remove dislike if active
        if (dislikeBtn.classList.contains('active')) {
            dislikeBtn.classList.remove('active');
            dislikeIcon.classList.replace('fa-solid', 'fa-regular');
        }

        likeBtn.classList.toggle('active');

        if (likeBtn.classList.contains('active')) {
            likeIcon.classList.replace('fa-regular', 'fa-solid');
        } else {
            likeIcon.classList.replace('fa-solid', 'fa-regular');
        }
    });

    // DISLIKE
    dislikeBtn.addEventListener('click', () => {

        if (likeBtn.classList.contains('active')) {
            likeBtn.classList.remove('active');
            likeIcon.classList.replace('fa-solid', 'fa-regular');
        }

        dislikeBtn.classList.toggle('active');

        if (dislikeBtn.classList.contains('active')) {
            dislikeIcon.classList.replace('fa-regular', 'fa-solid');
        } else {
            dislikeIcon.classList.replace('fa-solid', 'fa-regular');
        }
    });

    // HEART
    heartBtn.addEventListener('click', () => {

        heartBtn.classList.toggle('active');

        if (heartBtn.classList.contains('active')) {
            heartIcon.classList.replace('fa-regular', 'fa-solid');
        } else {
            heartIcon.classList.replace('fa-solid', 'fa-regular');
        }
    });

});