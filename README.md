# Forge Foundation

You are NOT building a landing page.

You are NOT building a dashboard.

You are NOT building a course website.

You are building the foundation of a production-grade engineering learning platform.

The goal is to create a reusable application shell, design language, component system and navigation architecture that every future page will use.

This is the first implementation phase.

Nothing should feel AI generated.

Everything should feel handcrafted.

========================================================

PROJECT

Open Engineering Hub

The world's free and open-source engineering learning platform.

Mission:

Help developers master engineering by building real systems.

Learning happens through

CLI

Interactive Labs

Visual Simulations

Projects

Debugging

Research

NOT by reading long articles.

========================================================

DESIGN PHILOSOPHY

Imagine Apple designing an engineering IDE.

The interface should feel

Professional

Minimal

Calm

Premium

Focused

Timeless

Never playful.

Never childish.

Never colorful.

Never look like an LMS.

Never look like a marketing website.

Never look like Boot.dev.

Never look like Udemy.

Instead create something that feels like

VS Code

Cursor

Linear

Raycast

Warp

Arc Browser

GitHub

JetBrains

while still having its own identity.

========================================================

CORE PRODUCT PHILOSOPHY

The learner should always feel

"I am engineering."

not

"I am taking a course."

Reading is secondary.

Building is primary.

Text should only appear when necessary.

Use visuals whenever possible.

========================================================

IMPLEMENTATION GOAL

Only build the permanent application shell.

No fake dashboard.

No analytics.

No charts.

No placeholder statistics.

No fake users.

No marketing cards.

No testimonials.

No pricing.

No hero section.

========================================================

APPLICATION STRUCTURE

Create

Top Navigation

Left Sidebar

Main Workspace

Right Context Panel

Bottom Terminal Panel

Everything must be responsive.

Desktop first.

Tablet second.

Mobile third.

========================================================

TOP NAVIGATION

Minimal height.

Contains only

Logo

Global Search

Command Palette

Notifications

Theme Switch

Profile

Nothing else.

========================================================

LEFT SIDEBAR

Compact.

Collapsible.

Only use Lucide icons.

Small labels.

Large spacing.

Sections

Workspace

Roadmap

Lessons

Labs

Projects

Research

Notebook

Community

Progress

Settings

Hover states must feel premium.

========================================================

MAIN WORKSPACE

This is where every lesson, lab, project and research page will load.

It should occupy almost the entire screen.

Maximum focus.

Large whitespace.

Excellent typography.

========================================================

RIGHT CONTEXT PANEL

Adaptive.

Collapsible.

Used later for

AI Mentor

Current Lesson

Documentation

References

Notes

Bookmarks

Task Details

Do not fill it with placeholder content.

========================================================

BOTTOM PANEL

Integrated terminal.

Inspired by Warp and VS Code.

Future-ready.

Multiple tabs.

Resizable.

Collapsible.

========================================================

DESIGN SYSTEM

Create reusable design tokens.

Everything should use tokens.

Never hardcode values.

========================================================

TYPOGRAPHY

Primary Font

Geist

Fallback

Inter

Monospace

JetBrains Mono

Typography hierarchy

Display

Heading

Title

Subtitle

Body

Caption

Code

CLI

Buttons

Navigation

Everything must be consistent.

========================================================

COLOR SYSTEM

Dark Theme

Background

#09090B

Surface

#111827

Elevated Surface

#1A2333

Primary Accent

#00C97A

Secondary Accent

#22D3EE

Info

#3B82F6

Warning

#F59E0B

Danger

#EF4444

Research

#8B5CF6

Text Primary

#F8FAFC

Text Secondary

#94A3B8

Border

#293548

Terminal

Almost Black

Light theme should also be fully supported.

========================================================

SPACING

Use an 8pt design system.

Never use random spacing.

Consistent padding.

Consistent margins.

Consistent gaps.

========================================================

BORDER RADIUS

Cards

16

Buttons

12

Inputs

12

Dialogs

20

Panels

16

========================================================

ICONS

Use only Lucide.

Never mix icon libraries.

========================================================

ILLUSTRATIONS

Do NOT use stock illustrations.

Instead create a clean engineering visual language.

Simple vector illustrations.

System diagrams.

Terminal thumbnails.

Workflow graphics.

Knowledge maps.

Engineering icons.

========================================================

ANIMATION

Very subtle.

150ms–250ms.

No flashy effects.

Use animation only to communicate state changes.

========================================================

SOUNDS

Prepare architecture only.

Do not implement.

Support future

Terminal

Command Success

Mission Complete

Achievement

Notification

========================================================

ACCESSIBILITY

WCAG AA minimum.

Keyboard navigation.

Screen reader support.

High contrast.

Reduced motion.

========================================================

TECH STACK

Framework

React

Build Tool

Vite

Language

TypeScript

Styling

Tailwind CSS

Components

shadcn/ui

Icons

Lucide

Animations

Motion

State

Zustand

Forms

React Hook Form

Validation

Zod

Command Palette

cmdk

Terminal

xterm.js

Code Editor

Monaco Editor

Charts

Recharts

Flow Graph

React Flow

3D

React Three Fiber

Three.js

Simple animations only.

No unnecessary 3D yet.

Future support only.

========================================================

OUTPUT

Only build

Application Shell

Navigation

Design System

Theme

Reusable Components

Responsive Layout

Global Component Library

Do NOT create lessons.

Do NOT create dashboard content.

Do NOT generate placeholder cards.

Do NOT create fake statistics.

Build the permanent foundation that every future page will reuse.

Think long-term.

Think maintainability.

Think scalability.

Think open source.

Every decision should make future development easier.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/5d4ba59c-28ae-4df7-b185-bb967f962a43).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
