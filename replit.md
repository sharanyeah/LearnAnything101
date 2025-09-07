# Overview

This is a learning management application built with React and Express that helps users create and manage personalized learning plans. The system generates structured learning roadmaps based on user-specified topics and durations, complete with subtopics, resources, progress tracking, and note-taking capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with pages for dashboard, plan creation, roadmap, resources, progress tracking, and notes
- **State Management**: TanStack React Query for server state management and caching
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with a dark theme configuration and CSS custom properties for theming
- **Mobile Support**: Responsive design with mobile-specific navigation and breakpoint handling

## Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **API Design**: RESTful API structure with route handlers for learning plans, subtopics, resources, roadmap days, and notes
- **Data Storage**: In-memory storage implementation with interfaces for future database integration
- **Development**: Vite middleware integration for development with hot module replacement

## Database Design
- **ORM**: Drizzle ORM configured for PostgreSQL with schema definitions
- **Schema**: Structured tables for learning plans, subtopics, resources, roadmap days, and notes with proper foreign key relationships
- **Database Provider**: Neon Database (serverless PostgreSQL) based on connection string configuration
- **Migrations**: Drizzle Kit for schema migrations and database management

## Key Features
- **AI-Powered Content Generation**: Wikipedia API integration for topic research and automatic subtopic generation
- **Progress Tracking**: Completion status tracking for subtopics and resources with visual progress indicators
- **Learning Roadmap**: Daily study schedule generation with time-based learning paths
- **Resource Management**: Categorized learning materials (articles, videos, courses) with external link support
- **Note-Taking**: Integrated note system for capturing learning insights and thoughts

## Authentication & Authorization
Currently uses basic session-based approach without user authentication - designed for single-user scenarios or future multi-user extension.

# External Dependencies

## Core Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL database connection
- **drizzle-orm**: Type-safe database ORM for PostgreSQL operations
- **@tanstack/react-query**: Server state management and data fetching
- **wouter**: Lightweight client-side routing for React

## UI & Styling
- **@radix-ui/***: Comprehensive set of unstyled, accessible UI primitives
- **tailwindcss**: Utility-first CSS framework for styling
- **class-variance-authority**: Utility for creating component variants
- **lucide-react**: Icon library for consistent iconography

## Development Tools
- **vite**: Fast build tool and development server
- **typescript**: Static type checking for JavaScript
- **drizzle-kit**: Database schema management and migrations
- **esbuild**: Fast JavaScript bundler for production builds

## External APIs
- **Wikipedia REST API**: Fetches topic summaries and information for learning plan generation
- **Chart.js**: Data visualization library for progress tracking and analytics

## Session Management
- **connect-pg-simple**: PostgreSQL session store for Express sessions (configured but not actively used in current implementation)