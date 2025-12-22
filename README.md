# DW_Calendar - Grupo 10

## Project Description

DW Calendar is a digital personal agenda designed to provide a simple, intuitive, and efficient user experience. This Single Page Application (SPA) allows users to organize tasks, events, and appointments seamlessly using a custom Vanilla JS backend and an Electron native wrapper

## Instructions for Running the Application

1. **Install Dependencies**: Run `npm install` in the root directory.
2. **Launch Desktop App**: Run `npm run electron` to open the native window. [cite_start]The application is configured to connect automatically to the department's live server
3. [cite_start]**Web Access**: The application can also be accessed via a standard web browser at the live URL provided below

[cite_start]**Live Server URL:** [http://web-dev-grupo10.dei.uc.pt](http://web-dev-grupo10.dei.uc.pt)

## Local Setup (MongoDB & Server)

[cite_start]To initialize the application in a default state on a local machine

1. [cite_start]**Database Initialization**: Import the provided dataset using `mongoimport --db dw_calendar --collection events --file dataset.json`[cite: 48].
2. [cite_start]**Start Server**: Navigate to the server directory and run `node server.js` using Node.js native http[cite: 14].
3. **Access**: Open your browser at `http://localhost:3000`.

## Student Responsibilities

[cite_start]As required by the project guidelines, here is the distribution of tasks between group members[cite: 47]:

| Name | Responsibilities |
| João Verde | UI/UX Design, aesthetic components, and core frontend app mechanics. |
| António Simões | Database development (MongoDB), implementation of the native |
| Node.js server, and Electron configuration. |

## Screenshots

![Login-img](imgs/image.png)
![Register](imgs/image-2.png)
![Main-Page](imgs/image-1.png)
![add-event](imgs/image-3.png)
![Content](imgs/image-4.png)
![Calendar-menu](imgs/image-5.png)
