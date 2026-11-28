
import {
  loadProjects,
  saveProjects,
  type StoredProject,
} from './storage';

function createId(): number {
  return Date.now() + Math.floor(Math.random() * 1000);
}

function normalizeName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

export function getProjects(): StoredProject[] {
  return loadProjects([]);
}

export function createProject(
  name: string,
  description = ''
): StoredProject {
  const normalizedName = normalizeName(name);

  if (!normalizedName) {
    throw new Error('Введите название проекта.');
  }

  const projects = getProjects();

  const duplicate = projects.some(
    (project) =>
      project.name.toLowerCase() === normalizedName.toLowerCase()
  );

  if (duplicate) {
    throw new Error('Проект с таким названием уже существует.');
  }

  const project: StoredProject = {
    id: createId(),
    name: normalizedName,
    description: description.trim(),
    updated: new Date().toISOString(),
  };

  saveProjects([project, ...projects]);

  return project;
}

export function renameProject(
  id: number,
  newName: string
): StoredProject[] {
  const normalizedName = normalizeName(newName);

  if (!normalizedName) {
    throw new Error('Введите новое название проекта.');
  }

  const projects = getProjects();

  const duplicate = projects.some(
    (project) =>
      project.id !== id &&
      project.name.toLowerCase() === normalizedName.toLowerCase()
  );

  if (duplicate) {
    throw new Error('Проект с таким названием уже существует.');
  }

  const updatedProjects = projects.map((project) =>
    project.id === id
      ? {
          ...project,
          name: normalizedName,
          updated: new Date().toISOString(),
        }
      : project
  );

  saveProjects(updatedProjects);

  return updatedProjects;
}

export function deleteProject(id: number): StoredProject[] {
  const updatedProjects = getProjects().filter(
    (project) => project.id !== id
  );

  saveProjects(updatedProjects);

  return updatedProjects;
}

export function updateProjectDescription(
  id: number,
  description: string
): StoredProject[] {
  const updatedProjects = getProjects().map((project) =>
    project.id === id
      ? {
          ...project,
          description: description.trim(),
          updated: new Date().toISOString(),
        }
      : project
  );

  saveProjects(updatedProjects);

  return updatedProjects;
}
