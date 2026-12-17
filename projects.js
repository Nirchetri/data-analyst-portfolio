// Add one object between the brackets per completed project.
// Copy the example and remove its leading // marks. Use public links only.
const moreProjects = [
  // {
  //   title: 'Project title',
  //   category: 'Area of analysis',
  //   summary: 'What did you investigate? What did you find?',
  //   tools: ['SQL', 'Power BI'],
  //   url: 'https://github.com/your-account/your-project'
  // },
];

const list = document.getElementById('project-list');
for(const project of moreProjects){
  const item = document.createElement('article');
  item.className='feature extra';
  item.innerHTML='<div><div class="eyebrow"></div><h3></h3><p></p><div class="tags"></div></div>';
  item.querySelector('.eyebrow').textContent=project.category;
  item.querySelector('h3').textContent=project.title;
  item.querySelector('p').textContent=project.summary;
  for (const tool of project.tools||[]){
    const label=document.createElement('span');
    label.textContent=tool;
    item.querySelector('.tags').append(label);
  }
  if(project.url?.startsWith('https://')){
    const link=document.createElement('a');
    link.className='btn';link.href=project.url;link.target='_blank';
    link.rel='noopener';link.textContent='View project';item.append(link);
  }
  list.append(item);
}
