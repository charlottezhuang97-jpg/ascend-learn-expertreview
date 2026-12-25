// Match the displayed heading to the routed lesson, including practice URLs
// that share a unit number with a video (MindIE 1-1).
(() => {
  const params = new URLSearchParams(location.search);
  const course = window.AscendLearningRoutes?.[params.get('course')];
  if (!course) return;
  const unit = params.get('unit') || '1-1';
  const kind = params.get('mode') === 'ide' ? '实践' : '课程';
  const lesson = course.lessons.find(item => item.id === unit && item.kind === kind);
  if (!lesson) return;
  document.title = course.title + ' · ' + lesson.title + ' · 沉浸式学习';
  for (const name of document.querySelectorAll('.iv-course-name, .ex-course [data-ex-directory]')) {
    const text = [...name.childNodes].find(node => node.nodeType === Node.TEXT_NODE);
    if (text) text.nodeValue = course.title + ' ';
    else name.prepend(course.title + ' ');
  }
  for (const heading of document.querySelectorAll('#lessonTitle, #videoLessonTitle, .iv-part-title span:last-child, .ex-course .immersive-lesson-breadcrumb')) {
    heading.textContent = heading.classList.contains('immersive-lesson-breadcrumb')
      ? '/ ' + unit.split('-')[0] + ' ' + lesson.title
      : lesson.title;
  }
})();
