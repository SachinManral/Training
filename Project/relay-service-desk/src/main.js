import { RelayApp } from "./app.js";
import { StorageService } from "./services/storage.js";
import { TicketService } from "./services/ticket-service.js";

const root = document.querySelector("#app");
const storage = new StorageService();
const ticketService = new TicketService(storage);
const app = new RelayApp(root, ticketService);
app.mount();
