import { useEffect } from 'react';
import {
  registerPortfolioWebMcp,
  type WebMcpNoteEntry,
  type WebMcpProjectEntry,
} from './webmcp';

interface WebMcpBridgeProps {
  projects: WebMcpProjectEntry[];
  notes: WebMcpNoteEntry[];
}

export function WebMcpBridge({ projects, notes }: WebMcpBridgeProps) {
  useEffect(() => registerPortfolioWebMcp(projects, notes), [projects, notes]);
  return null;
}
