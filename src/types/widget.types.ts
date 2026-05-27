export type Snowflake = string;

/**
 * Game Widget Object representing a tile on a user's profile
 * showcasing their gaming interests.
 */
export interface GameWidget {
  id: Snowflake;
  updated_at: string; // ISO8601 timestamp
  data: GameWidgetData;
}

export type GameWidgetType =
  | "favorite_games"
  | "played_games"
  | "current_games"
  | "want_to_play_games"
  | "application";

export interface GameWidgetData {
  type: GameWidgetType;
  /** The widget's games (not applicable for "application" widgets) */
  games?: GameWidgetGame[];
  /** The application ID (only applicable for "application" widgets) */
  application_id?: Snowflake;
}

export interface GameWidgetGame {
  game_id: Snowflake;
  /** Optional comment to be displayed below the game in detailed game widgets */
  comment?: string | null;
  /** Tags to be displayed below the game in detailed game widgets */
  tags?: GameWidgetTag[];
}

export type GameWidgetTag =
  | "noob"
  | "learning_the_ropes"
  | "casual"
  | "getting_good"
  | "intermediate"
  | "expert"
  | "better_than_you"
  | "obsessed"
  | "love_it"
  | "kind_of_love_it"
  | "kind_of_hate_it"
  | "rage_quitting"
  | "like_it"
  | "frustrated"
  | "too_easy"
  | "looking_for_group"
  | "open_to_play"
  | "looking_for_tips"
  | "open_to_teach"
  | "looking_to_discuss";

/**
 * User Application Identity Object
 * The user's external identity for a connected application.
 */
export interface UserApplicationIdentity {
  application_id: Snowflake;
  provider_issued_user_id: string;
  profile?: PartialUserApplicationProfile;
  profiles?: PartialUserApplicationProfile[];
}

export interface PartialUserApplicationProfile {
  /** The external username of the user */
  username?: string | null;
  /** Custom metadata (max 25 keys, 1024 characters per key and value) */
  metadata?: Record<string, string> | null;
  /** The user application data */
  data?: UserApplicationProfileData;
  /** Whether the data is trusted (set by application bot) */
  data_trusted?: boolean;
  connection_visible?: boolean;
}

export interface UserApplicationProfileData {
  /** The primary user application data */
  primary?: UserApplicationProfilePrimaryData;
  /** The dynamic user application data */
  dynamic?: UserApplicationProfileDynamicData[];
}

/**
 * Primary user application data structure
 */
export interface UserApplicationProfilePrimaryData {
  season?: string;
  /** The current rank the user has in-game */
  rank_name?: string;
  /** The highest rank the user ever had in-game */
  highest_rank?: string;
  /** The name of the featured played character */
  featured_played_character?: string;
  /** The image of the featured played character */
  featured_played_character_image?: UnfurledMediaItem;
  /** Duration (in hours) that the user has played the game for */
  playtime_hours?: number;
  total_wins?: number;
  current_period_wins?: number;
  total_games?: number;
  current_period_games?: number;
  total_kills?: number;
  current_period_kills?: number;
  total_assists?: number;
  current_period_assists?: number;
  total_deaths?: number;
  current_period_deaths?: number;
  
  // Custom or game-specific primary fields
  /** The name of the game server */
  server_name?: string;
  /** The ID of the in-game account */
  user_id?: string;
  /** The union level */
  union_level?: string;
  total_resonators?: number;
  total_achievements?: number;
  total_echoes?: number;
  login_days?: number;
  data_bank_level?: string;
}

export interface UnfurledMediaItem {
  url: string;
  width?: number;
  height?: number;
}

export enum DynamicDataType {
  TEXT = 1,
  NUMBER = 2,
  IMAGE = 3,
}

export interface UserApplicationProfileDynamicData {
  /** 1 = TEXT, 2 = NUMBER, 3 = IMAGE */
  type: DynamicDataType;
  /** The name of the dynamic field */
  name: string;
  /** The value (scalar or object depending on type) */
  value: string | number | DynamicImageValue;
}

export interface DynamicImageValue {
  url: string;
}

/**
 * Structure of a Widget Configuration
 */
export interface WidgetConfig {
  id: Snowflake;
  display_name: string;
  status: "published" | "draft";
  surfaces: Record<string, WidgetSurface>;
}

export type SurfaceType =
  | "widget_top"
  | "widget_bottom"
  | "add_widget_preview"
  | "mini_profile"
  | "activity_accessory";

export interface WidgetSurface {
  /** The layout used for this surface */
  layout: string;
  /** The components of the surface */
  components: Record<string, WidgetSurfaceComponent>;
}

export interface WidgetSurfaceComponent {
  /** The fields of the component */
  fields: Record<string, WidgetSurfaceComponentField>;
}

export interface WidgetSurfaceComponentField {
  /** The type of the value */
  value_type: "data" | "custom_string" | "application_asset" | "application_localized_string";
  /** The presentation type of the value */
  presentation_type: "image" | "number" | "text" | "duration";
  /** The actual value or reference key to the data (e.g. "rank_name", "total_wins") */
  value: string;
  /** The fallback value if the value is unavailable */
  fallback?: WidgetSurfaceComponentField;
}
