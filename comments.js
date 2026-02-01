// comments.js - КОММЕНТАРИИ (упрощенный)
console.log('💬 Загрузка модуля комментариев...');

let currentPostId = null;

// Показать комментарии к посту
function showPostComments(postId) {
    console.log(`💬 Открытие комментариев для поста ${postId}`);
    
    if (!window.currentUser) return;
    
    currentPostId = postId;
    
    // Загружаем комментарии
    const post = findPostById(postId);
    
    if (!post) {
        showNotification('Пост не найден', 'error');
        return;
    }
    
    // Показываем модалку
    showModal('commentsModal');
    
    // Загружаем комментарии
    loadPostComments(post);
}

// Найти пост по ID (ищет в своих постах и постах друзей)
function findPostById(postId) {
    // Сначала в своих постах
    if (window.currentUser.posts) {
        const ownPost = window.currentUser.posts.find(p => p.id === postId);
        if (ownPost) return { ...ownPost, isOwn: true, author: window.currentUser };
    }
    
    // Потом в постах друзей
    const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
    
    for (const user of users) {
        if (user.posts) {
            const friendPost = user.posts.find(p => p.id === postId);
            if (friendPost) {
                return { ...friendPost, isOwn: false, author: user };
            }
        }
    }
    
    return null;
}

// Загрузить комментарии поста
function loadPostComments(post) {
    const modalBody = document.getElementById('commentsModalBody');
    if (!modalBody) return;
    
    const comments = post.comments || [];
    
    modalBody.innerHTML = `
        <div style="margin-bottom: 20px;">
            <h3 style="color: var(--text-light); margin-bottom: 15px; display: flex; align-items: center; gap: 10px;">
                <span>💬</span>
                <span>Комментарии к посту</span>
                <span style="background: var(--primary-color); color: white; font-size: 12px; padding: 2px 8px; border-radius: 10px;">
                    ${comments.length}
                </span>
            </h3>
            
            <div style="background: var(--surface-light); border-radius: 12px; padding: 15px; margin-bottom: 20px;">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                    <img src="${post.author.avatar || generateAvatar(post.author.username)}" 
                         style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover; border: 2px solid var(--primary-color);"
                         alt="${post.author.username}">
                    <div>
                        <div style="font-weight: 600; font-size: 14px; color: var(--text-light);">
                            ${post.author.username}
                        </div>
                        <div style="font-size: 12px; color: #666;">
                            ${formatDate(post.timestamp)}
                        </div>
                    </div>
                </div>
                <div style="color: var(--text-light); font-size: 14px; line-height: 1.5;">
                    ${post.text || 'Пост без текста'}
                </div>
            </div>
            
            <div id="commentsList" style="max-height: 300px; overflow-y: auto; margin-bottom: 20px;"></div>
            
            <div class="comment-input" style="display: flex; gap: 10px; align-items: center;">
                <input type="text" id="newCommentInput" 
                       placeholder="Напишите комментарий..." 
                       style="flex: 1; padding: 12px 16px; border: 2px solid var(--border-light); 
                              border-radius: 20px; background: var(--surface-light); 
                              color: var(--text-light); outline: none;"
                       onkeypress="if(event.key === 'Enter') addCommentToPost()">
                <button class="modal-btn" onclick="addCommentToPost()" 
                        style="padding: 12px 24px; border-radius: 20px; font-size: 14px;">
                    Отправить
                </button>
            </div>
        </div>
    `;
    
    const commentsList = document.getElementById('commentsList');
    if (!commentsList) return;
    
    if (comments.length === 0) {
        commentsList.innerHTML = `
            <div style="text-align: center; padding: 30px 20px; color: #999;">
                <div style="font-size: 48px; margin-bottom: 10px;">💬</div>
                <p style="color: #888;">Пока нет комментариев</p>
                <p style="color: #666; font-size: 14px;">Будьте первым, кто оставит комментарий!</p>
            </div>
        `;
        return;
    }
    
    // Показываем комментарии
    comments.forEach(comment => {
        const commentElement = createCommentElement(comment);
        commentsList.appendChild(commentElement);
    });
}

// Создать элемент комментария
function createCommentElement(comment) {
    const commentDiv = document.createElement('div');
    commentDiv.className = 'comment';
    commentDiv.style.cssText = `
        display: flex; gap: 12px; padding: 12px; margin-bottom: 10px;
        background: var(--surface-light); border-radius: 12px;
    `;
    
    const time = formatDate(comment.timestamp);
    const author = comment.author || 'Аноним';
    const avatar = comment.avatar || generateAvatar(author);
    
    commentDiv.innerHTML = `
        <img src="${avatar}" 
             style="width: 36px; height: 36px; border-radius: 50%; object-fit: cover; 
                    border: 2px solid var(--primary-color); flex-shrink: 0;"
             alt="${author}">
        <div style="flex: 1; min-width: 0;">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
                <div style="font-weight: 600; font-size: 14px; color: var(--text-light);">
                    ${author}
                </div>
                <div style="font-size: 11px; color: #666; margin-left: auto;">
                    ${time}
                </div>
            </div>
            <div style="color: var(--text-light); font-size: 14px; line-height: 1.5; word-break: break-word;">
                ${comment.text}
            </div>
            <div style="display: flex; gap: 15px; margin-top: 8px;">
                <button onclick="likeComment('${comment.id}')" 
                        style="background: none; border: none; color: ${comment.liked ? '#f56565' : '#666'}; 
                               cursor: pointer; font-size: 12px; display: flex; align-items: center; gap: 4px;">
                    <span>❤️</span>
                    <span>${comment.likes || 0}</span>
                </button>
                <button onclick="replyToComment('${comment.id}', '${author}')" 
                        style="background: none; border: none; color: #666; cursor: pointer; font-size: 12px;">
                    Ответить
                </button>
                ${comment.authorId === window.currentUser?.id ? `
                    <button onclick="deleteComment('${comment.id}')" 
                            style="background: none; border: none; color: #f56565; cursor: pointer; 
                                   font-size: 12px; margin-left: auto;">
                        Удалить
                    </button>
                ` : ''}
            </div>
        </div>
    `;
    
    return commentDiv;
}

// Добавить комментарий
function addCommentToPost() {
    const input = document.getElementById('newCommentInput');
    const commentText = input?.value?.trim();
    
    if (!commentText || !currentPostId || !window.currentUser) {
        showNotification('Введите комментарий', 'warning');
        return;
    }
    
    const post = findPostById(currentPostId);
    if (!post) {
        showNotification('Пост не найден', 'error');
        return;
    }
    
    // Создаем комментарий
    const comment = {
        id: 'comment_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
        text: commentText,
        author: window.currentUser.username,
        authorId: window.currentUser.id,
        avatar: window.currentUser.avatar || generateAvatar(window.currentUser.username),
        timestamp: new Date().toISOString(),
        likes: 0,
        liked: false,
        replies: []
    };
    
    // Добавляем комментарий к посту
    if (post.isOwn) {
        // Свой пост
        if (!post.comments) post.comments = [];
        post.comments.push(comment);
        
        // Обновляем в своем профиле
        const postIndex = window.currentUser.posts.findIndex(p => p.id === currentPostId);
        if (postIndex !== -1) {
            if (!window.currentUser.posts[postIndex].comments) window.currentUser.posts[postIndex].comments = [];
            window.currentUser.posts[postIndex].comments.push(comment);
            saveCurrentUser();
        }
    } else {
        // Чужой пост - сохраняем локально
        if (!post.comments) post.comments = [];
        post.comments.push(comment);
        
        // Сохраняем в localStorage как временные комментарии
        const tempComments = JSON.parse(localStorage.getItem('mxm_temp_comments')) || {};
        if (!tempComments[currentPostId]) tempComments[currentPostId] = [];
        tempComments[currentPostId].push(comment);
        localStorage.setItem('mxm_temp_comments', JSON.stringify(tempComments));
    }
    
    // Отправляем на сервер
    if (window.socket && window.socket.connected) {
        window.socket.emit('new_comment', {
            postId: currentPostId,
            commentId: comment.id,
            commentText: commentText,
            postAuthorId: post.author.id,
            timestamp: comment.timestamp
        });
    }
    
    // Очищаем поле ввода
    if (input) {
        input.value = '';
        input.focus();
    }
    
    // Обновляем список комментариев
    loadPostComments(post);
    
    // Прокручиваем к новому комментарию
    const commentsList = document.getElementById('commentsList');
    if (commentsList) {
        commentsList.scrollTop = commentsList.scrollHeight;
    }
    
    showNotification('Комментарий добавлен!', 'success');
}

// Лайкнуть комментарий
function likeComment(commentId) {
    if (!window.currentUser) return;
    
    const post = findPostById(currentPostId);
    if (!post || !post.comments) return;
    
    const commentIndex = post.comments.findIndex(c => c.id === commentId);
    if (commentIndex === -1) return;
    
    const comment = post.comments[commentIndex];
    comment.liked = !comment.liked;
    comment.likes = comment.liked ? (comment.likes || 0) + 1 : Math.max(0, (comment.likes || 1) - 1);
    
    // Обновляем UI
    loadPostComments(post);
    
    showNotification(comment.liked ? 'Комментарий понравился!' : 'Лайк удален', 'info');
}

// Ответить на комментарий
function replyToComment(commentId, authorName) {
    const input = document.getElementById('newCommentInput');
    if (input) {
        input.value = `@${authorName} `;
        input.focus();
    }
}

// Удалить комментарий
function deleteComment(commentId) {
    if (!window.currentUser) return;
    
    if (!confirm('Удалить этот комментарий?')) return;
    
    const post = findPostById(currentPostId);
    if (!post || !post.comments) return;
    
    const commentIndex = post.comments.findIndex(c => c.id === commentId);
    if (commentIndex === -1) return;
    
    // Проверяем, что это наш комментарий
    const comment = post.comments[commentIndex];
    if (comment.authorId !== window.currentUser.id) {
        showNotification('Вы не можете удалить чужой комментарий', 'error');
        return;
    }
    
    post.comments.splice(commentIndex, 1);
    
    // Обновляем данные
    if (post.isOwn) {
        const postIndex = window.currentUser.posts.findIndex(p => p.id === currentPostId);
        if (postIndex !== -1 && window.currentUser.posts[postIndex].comments) {
            const userCommentIndex = window.currentUser.posts[postIndex].comments.findIndex(c => c.id === commentId);
            if (userCommentIndex !== -1) {
                window.currentUser.posts[postIndex].comments.splice(userCommentIndex, 1);
                saveCurrentUser();
            }
        }
    } else {
        // Удаляем временный комментарий
        const tempComments = JSON.parse(localStorage.getItem('mxm_temp_comments')) || {};
        if (tempComments[currentPostId]) {
            const tempIndex = tempComments[currentPostId].findIndex(c => c.id === commentId);
            if (tempIndex !== -1) {
                tempComments[currentPostId].splice(tempIndex, 1);
                localStorage.setItem('mxm_temp_comments', JSON.stringify(tempComments));
            }
        }
    }
    
    // Обновляем UI
    loadPostComments(post);
    
    showNotification('Комментарий удален', 'info');
}

// Загрузить временные комментарии для поста
function loadTempCommentsForPost(postId) {
    const tempComments = JSON.parse(localStorage.getItem('mxm_temp_comments')) || {};
    return tempComments[postId] || [];
}

// Экспортируем функции
window.showPostComments = showPostComments;
window.addCommentToPost = addCommentToPost;
window.likeComment = likeComment;
window.replyToComment = replyToComment;
window.deleteComment = deleteComment;
window.loadTempCommentsForPost = loadTempCommentsForPost;

console.log('✅ Модуль комментариев загружен');