// This function modifies the loadState method to ensure that all game profiles are backfilled correctly.
function loadState() {
    const defaultProfile = {...}; // Your default profile structure
    const storedProfiles = {...}; // Your stored profiles
    const allGames = ['puzzle', 'creative', 'gameX', 'gameY'];  // List of all games including puzzle and creative

    const profiles = {};
    allGames.forEach(game => {
        // Ensure profiles[game] is always defined
        profiles[game] = storedProfiles[game] || {...defaultProfile, game: game};  // Merge logic with defaultProfile
    });
    return profiles;
}

export default loadState;
