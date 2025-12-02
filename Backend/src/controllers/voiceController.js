import { parseVoiceToTaskFields } from "../services/voiceParseService.js";
import logger from "../config/logger.js";

export const parseVoice = async (req, res, next) => {
  try {
    const { transcript } = req.body;
    logger.info("Received voice parse request", {
      hasTranscript: Boolean(transcript),
      transcriptSample: transcript ? transcript.slice(0, 100) : null,
    });

    if (!transcript) {
      logger.warn("Voice parse failed: transcript missing");
      return res.status(400).json({ message: "Transcript is required" });
    }

    const parsed = await parseVoiceToTaskFields(transcript);
    logger.info("Voice parsed successfully", {
      title: parsed.title,
      priority: parsed.priority,
      status: parsed.status,
      dueDateISO: parsed.dueDateISO,
    });

    return res.json({
      transcript: parsed.transcript,
      title: parsed.title,
      description: parsed.description,
      priority: parsed.priority,
      status: parsed.status,
      dueDateISO: parsed.dueDateISO,
    });
  } catch (err) {
    logger.error("Error in parseVoice controller", {
      error: err.message,
      stack: err.stack,
    });
    next(err);
  }
};
