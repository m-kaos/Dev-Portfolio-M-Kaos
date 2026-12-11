import workItemsData from '../data/workItems.json';

export interface WorkItem {
  id: number;
  title: string;
  date: string;
  description: string;
  url: string;
  thumbnail?: string;
}

interface WorkItemData {
  id: number;
  url: string;
  description: string;
  order: number;
  title?: string;
  date?: string;
  thumbnail?: string;
}

export const WORK_ITEMS: WorkItem[] = (workItemsData as WorkItemData[])
  .slice()
  .sort((a, b) => a.order - b.order)
  .map((item) => ({
    id: item.id,
    title: item.title || 'Untitled Project',
    date: item.date || new Date().getFullYear().toString(),
    description: item.description,
    url: item.url,
    thumbnail: item.thumbnail,
  }));

export function domainOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
