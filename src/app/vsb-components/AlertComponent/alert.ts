export class Alert {
    type: AlertType;
    message: string;
    title : string;
}

export enum AlertType {
    Success,
    Error,
    Info,
    Warning
}