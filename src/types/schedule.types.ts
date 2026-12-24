// THIS FILE IS GENERATED - DO NOT EDIT DIRECTLY

import { PriceData } from './pricedata.types.js';

/** Types of schedule entries for parks */
export enum ScheduleTypeEnum {
    "OPERATING" = 'OPERATING',
    "TICKETED_EVENT" = 'TICKETED_EVENT',
    "PRIVATE_EVENT" = 'PRIVATE_EVENT',
    "EXTRA_HOURS" = 'EXTRA_HOURS',
    "INFO" = 'INFO',
}

/** Types of schedule entries for parks */
export type ScheduleType = keyof typeof ScheduleTypeEnum;

/** Convert a string to a {@link ScheduleTypeEnum} value (case-insensitive) */
export function StringToScheduleType(value: string): ScheduleTypeEnum {
    const lowerValue = value.toLowerCase();
    switch (lowerValue) {
        case 'operating':
            return ScheduleTypeEnum.OPERATING;
        case 'ticketed_event':
            return ScheduleTypeEnum.TICKETED_EVENT;
        case 'private_event':
            return ScheduleTypeEnum.PRIVATE_EVENT;
        case 'extra_hours':
            return ScheduleTypeEnum.EXTRA_HOURS;
        case 'info':
            return ScheduleTypeEnum.INFO;
    }
    throw new Error('Unknown ScheduleType value: ' + value);
}

/** Types of purchase on a schedule entry. ADMISSION is park entry, PACKAGE is one price covering several attractions, ATTRACTION is a price for a single attraction */
export enum SchedulePriceTypeEnum {
    "ADMISSION" = 'ADMISSION',
    "PACKAGE" = 'PACKAGE',
    "ATTRACTION" = 'ATTRACTION',
}

/** Types of purchase on a schedule entry. ADMISSION is park entry, PACKAGE is one price covering several attractions, ATTRACTION is a price for a single attraction */
export type SchedulePriceType = keyof typeof SchedulePriceTypeEnum;

/** Convert a string to a {@link SchedulePriceTypeEnum} value (case-insensitive) */
export function StringToSchedulePriceType(value: string): SchedulePriceTypeEnum {
    const lowerValue = value.toLowerCase();
    switch (lowerValue) {
        case 'admission':
            return SchedulePriceTypeEnum.ADMISSION;
        case 'package':
            return SchedulePriceTypeEnum.PACKAGE;
        case 'attraction':
            return SchedulePriceTypeEnum.ATTRACTION;
    }
    throw new Error('Unknown SchedulePriceType value: ' + value);
}

/** Something sold for the date of a schedule entry e.g. a queue-skipping package */
export type SchedulePriceObject = {
    
    /** Type of purchase e.g. PACKAGE, ATTRACTION, etc. */
    type: SchedulePriceType;
    
    /** Identifier of the purchase. Keep it the same from day to day */
    id: string;
    
    /** Name of the purchase, as the park sells it */
    name: string;
    
    /** Price of the purchase on this date */
    price: PriceData;
    
    /** Whether the purchase can currently be bought. false when it is sold out or no longer on sale */
    available?: boolean;
}

/** Represents a single schedule entry */
export type ScheduleEntry = {
    
    /** The date of the schedule entry, YYYY-MM-DD format */
    date: string;
    
    /** Type of schedule entry e.g. OPERATING, EXTRA_HOURS, etc. */
    type: ScheduleType;
    
    /** Optional description of the schedule entry */
    description?: string;
    
    /** Opening time for this schedule entry */
    openingTime: string;
    
    /** Closing time for this schedule entry */
    closingTime: string;
    
    /** What is on sale for this date. Only the dates a park publishes prices for carry it */
    purchases?: SchedulePriceObject[];
}

/** Represents the schedule for a specific park entity */
export type EntitySchedule = {
    
    /** Identifier of the park entity this schedule belongs to */
    id: string;
    
    /** Array of schedule entries for the park */
    schedule: ScheduleEntry[];
}


// Runtime Schema Registration
import { registerTypeSchema } from "../type_register.js";

registerTypeSchema("ScheduleType", {
  "type": "string",
  "enum": [
    "OPERATING",
    "TICKETED_EVENT",
    "PRIVATE_EVENT",
    "EXTRA_HOURS",
    "INFO"
  ],
  "description": "Types of schedule entries for parks"
});

registerTypeSchema("SchedulePriceType", {
  "type": "string",
  "enum": [
    "ADMISSION",
    "PACKAGE",
    "ATTRACTION"
  ],
  "description": "Types of purchase on a schedule entry. ADMISSION is park entry, PACKAGE is one price covering several attractions, ATTRACTION is a price for a single attraction"
});

registerTypeSchema("SchedulePriceObject", {
  "type": "object",
  "required": [
    "type",
    "id",
    "name",
    "price"
  ],
  "properties": {
    "type": {
      "$ref": "#/properties/SchedulePriceType",
      "description": "Type of purchase e.g. PACKAGE, ATTRACTION, etc."
    },
    "id": {
      "type": "string",
      "description": "Identifier of the purchase. Keep it the same from day to day"
    },
    "name": {
      "type": "string",
      "description": "Name of the purchase, as the park sells it"
    },
    "price": {
      "$ref": "#/properties/PriceData",
      "description": "Price of the purchase on this date"
    },
    "available": {
      "type": "boolean",
      "description": "Whether the purchase can currently be bought. false when it is sold out or no longer on sale"
    }
  },
  "description": "Something sold for the date of a schedule entry e.g. a queue-skipping package"
});

registerTypeSchema("ScheduleEntry", {
  "type": "object",
  "required": [
    "date",
    "type",
    "openingTime",
    "closingTime"
  ],
  "properties": {
    "date": {
      "type": "string",
      "description": "The date of the schedule entry, YYYY-MM-DD format",
      "format": "date",
      "example": "1992-04-12"
    },
    "type": {
      "$ref": "#/properties/ScheduleType",
      "description": "Type of schedule entry e.g. OPERATING, EXTRA_HOURS, etc."
    },
    "description": {
      "type": "string",
      "description": "Optional description of the schedule entry"
    },
    "openingTime": {
      "type": "string",
      "format": "date-time",
      "description": "Opening time for this schedule entry",
      "example": "1992-04-12T09:00:00-07:00"
    },
    "closingTime": {
      "type": "string",
      "format": "date-time",
      "description": "Closing time for this schedule entry",
      "example": "1992-04-12T17:00:00-07:00"
    },
    "purchases": {
      "type": "array",
      "items": {
        "$ref": "#/properties/SchedulePriceObject"
      },
      "description": "What is on sale for this date. Only the dates a park publishes prices for carry it"
    }
  },
  "description": "Represents a single schedule entry"
});

registerTypeSchema("EntitySchedule", {
  "type": "object",
  "required": [
    "id",
    "schedule"
  ],
  "properties": {
    "id": {
      "type": "string",
      "description": "Identifier of the park entity this schedule belongs to"
    },
    "schedule": {
      "type": "array",
      "items": {
        "$ref": "#/properties/ScheduleEntry"
      },
      "description": "Array of schedule entries for the park"
    }
  },
  "description": "Represents the schedule for a specific park entity"
});

