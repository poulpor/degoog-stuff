# ibou-api-search

You'll need an ibou API key, which you can get at https://platform.ibou.com/fr

## Usage
For a degoog web engine, use /v1/results (default `results` in plugin's settings): it already returns the host, URL, title, snippet, and language for 2 units per call. /v1/passage adds the most relevant passage but costs 3 units, while /v1/page costs 5 units.
